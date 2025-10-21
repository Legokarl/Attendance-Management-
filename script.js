// ============================
// Face Recognition Attendance System
// ============================

// Global Variables
let modelsLoaded = false;
let registerStream = null;
let attendanceStream = null;
let attendanceInterval = null;
let markedToday = new Set();

// Storage Keys
const USERS_KEY = 'faceAttendance_users';
const LOGS_KEY = 'faceAttendance_logs';

// ============================
// Initialize on Page Load
// ============================
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Initializing Face Recognition Attendance System...');
    
    // Load face-api models
    await loadModels();
    
    // Initialize camera lists
    await enumerateCameras();
    
    // Setup tab navigation
    setupTabs();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update UI
    updateManageTab();
    updateLogsTab();
    
    // Update marked today from logs
    updateMarkedToday();
});

// ============================
// Load face-api.js Models
// ============================
async function loadModels() {
    try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
        
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
            faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
            faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL)
        ]);
        
        modelsLoaded = true;
        console.log('✅ Face-api models loaded successfully');
    } catch (error) {
        console.error('❌ Error loading models:', error);
        showStatus('registerStatus', 'Failed to load face detection models. Please refresh the page.', 'error');
    }
}

// ============================
// Camera Enumeration
// ============================
async function enumerateCameras() {
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        
        const registerSelect = document.getElementById('registerCamera');
        const attendanceSelect = document.getElementById('attendanceCamera');
        
        // Clear existing options
        registerSelect.innerHTML = '';
        attendanceSelect.innerHTML = '';
        
        if (videoDevices.length === 0) {
            registerSelect.innerHTML = '<option value="">No cameras found</option>';
            attendanceSelect.innerHTML = '<option value="">No cameras found</option>';
            return;
        }
        
        // Add camera options
        videoDevices.forEach((device, index) => {
            const label = device.label || `Camera ${index + 1}`;
            
            const option1 = document.createElement('option');
            option1.value = device.deviceId;
            option1.textContent = label;
            registerSelect.appendChild(option1);
            
            const option2 = document.createElement('option');
            option2.value = device.deviceId;
            option2.textContent = label;
            attendanceSelect.appendChild(option2);
        });
        
        console.log(`✅ Found ${videoDevices.length} camera(s)`);
        
        // Add change listeners
        registerSelect.addEventListener('change', () => startRegisterCamera());
        attendanceSelect.addEventListener('change', () => {
            if (attendanceInterval) {
                stopAttendance();
            }
        });
        
        // Start first camera automatically for register tab
        startRegisterCamera();
        
    } catch (error) {
        console.error('❌ Error enumerating cameras:', error);
    }
}

// ============================
// Start Camera Streams
// ============================
async function startRegisterCamera() {
    const video = document.getElementById('registerVideo');
    const select = document.getElementById('registerCamera');
    const deviceId = select.value;
    
    // Stop existing stream
    if (registerStream) {
        registerStream.getTracks().forEach(track => track.stop());
    }
    
    if (!deviceId) return;
    
    try {
        const constraints = {
            video: {
                deviceId: { exact: deviceId },
                width: { ideal: 640 },
                height: { ideal: 480 }
            }
        };
        
        registerStream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = registerStream;
        console.log('✅ Register camera started');
    } catch (error) {
        console.error('❌ Error starting register camera:', error);
        showStatus('registerStatus', 'Failed to access camera. Please grant permission.', 'error');
    }
}

async function startAttendanceCamera() {
    const video = document.getElementById('attendanceVideo');
    const canvas = document.getElementById('attendanceCanvas');
    const select = document.getElementById('attendanceCamera');
    const deviceId = select.value;
    
    // Stop existing stream
    if (attendanceStream) {
        attendanceStream.getTracks().forEach(track => track.stop());
    }
    
    if (!deviceId) {
        showStatus('attendanceStatus', 'Please select a camera first.', 'error');
        return false;
    }
    
    try {
        const constraints = {
            video: {
                deviceId: { exact: deviceId },
                width: { ideal: 640 },
                height: { ideal: 480 }
            }
        };
        
        attendanceStream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = attendanceStream;
        
        // Wait for video to be ready
        await new Promise((resolve) => {
            video.onloadedmetadata = () => {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                resolve();
            };
        });
        
        console.log('✅ Attendance camera started');
        return true;
    } catch (error) {
        console.error('❌ Error starting attendance camera:', error);
        showStatus('attendanceStatus', 'Failed to access camera. Please grant permission.', 'error');
        return false;
    }
}

// ============================
// Tab Navigation
// ============================
function setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.dataset.tab;
            
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            
            // Add active class to selected
            btn.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
            
            // Handle tab-specific actions
            if (targetTab === 'logs') {
                updateLogsTab();
            } else if (targetTab === 'manage') {
                updateManageTab();
            }
        });
    });
}

// ============================
// Event Listeners Setup
// ============================
function setupEventListeners() {
    // Register tab
    document.getElementById('userAge').addEventListener('input', updateRoleDisplay);
    document.getElementById('captureBtn').addEventListener('click', captureAndRegister);
    
    // Attendance tab
    document.getElementById('startAttendanceBtn').addEventListener('click', startAttendance);
    document.getElementById('stopAttendanceBtn').addEventListener('click', stopAttendance);
    
    // Logs tab
    document.getElementById('exportCsvBtn').addEventListener('click', exportLogsToCSV);
    
    // Manage tab
    document.getElementById('clearUsersBtn').addEventListener('click', clearUsers);
    document.getElementById('clearLogsBtn').addEventListener('click', clearLogs);
}

// ============================
// Register Face
// ============================
function updateRoleDisplay() {
    const age = parseInt(document.getElementById('userAge').value);
    const roleDisplay = document.getElementById('roleDisplay');
    
    if (!age || age < 1) {
        roleDisplay.style.display = 'none';
        return;
    }
    
    const role = age < 25 ? 'Student' : 'Staff';
    roleDisplay.textContent = `Role: ${role} ${role === 'Student' ? '👨‍🎓' : '👔'}`;
    roleDisplay.className = 'role-display ' + role.toLowerCase();
}

async function captureAndRegister() {
    const video = document.getElementById('registerVideo');
    const canvas = document.getElementById('registerCanvas');
    const nameInput = document.getElementById('userName');
    const ageInput = document.getElementById('userAge');
    
    const name = nameInput.value.trim();
    const age = parseInt(ageInput.value);
    
    // Validation
    if (!name) {
        showStatus('registerStatus', 'Please enter a name.', 'error');
        return;
    }
    
    if (!age || age < 1) {
        showStatus('registerStatus', 'Please enter a valid age.', 'error');
        return;
    }
    
    if (!modelsLoaded) {
        showStatus('registerStatus', 'Face detection models are still loading. Please wait.', 'error');
        return;
    }
    
    showStatus('registerStatus', 'Detecting face...', 'info');
    
    try {
        // Set canvas dimensions
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Detect face
        const detection = await faceapi
            .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceDescriptor();
        
        if (!detection) {
            showStatus('registerStatus', 'No face detected. Please position your face clearly in front of the camera.', 'error');
            return;
        }
        
        // Determine role
        const role = age < 25 ? 'Student' : 'Staff';
        
        // Create user object
        const user = {
            id: Date.now().toString(),
            name: name,
            age: age,
            role: role,
            descriptor: Array.from(detection.descriptor),
            registeredAt: new Date().toISOString()
        };
        
        // Save to localStorage
        const users = getUsers();
        users.push(user);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        
        showStatus('registerStatus', `✅ Face registered successfully! ${name} (${role})`, 'success');
        
        // Clear form
        nameInput.value = '';
        ageInput.value = '';
        document.getElementById('roleDisplay').style.display = 'none';
        
        console.log(`✅ Registered: ${name} as ${role}`);
        
    } catch (error) {
        console.error('❌ Error during registration:', error);
        showStatus('registerStatus', 'Error during face registration. Please try again.', 'error');
    }
}

// ============================
// Attendance Detection
// ============================
async function startAttendance() {
    if (!modelsLoaded) {
        showStatus('attendanceStatus', 'Face detection models are still loading. Please wait.', 'error');
        return;
    }
    
    const users = getUsers();
    if (users.length === 0) {
        showStatus('attendanceStatus', 'No registered users found. Please register faces first.', 'error');
        return;
    }
    
    // Start camera
    const started = await startAttendanceCamera();
    if (!started) return;
    
    const video = document.getElementById('attendanceVideo');
    const canvas = document.getElementById('attendanceCanvas');
    
    // Toggle buttons
    document.getElementById('startAttendanceBtn').style.display = 'none';
    document.getElementById('stopAttendanceBtn').style.display = 'inline-block';
    
    showStatus('attendanceStatus', 'Face detection active. Looking for registered faces...', 'info');
    
    // Create labeled descriptors
    const labeledDescriptors = users.map(user => {
        const descriptors = [new Float32Array(user.descriptor)];
        return new faceapi.LabeledFaceDescriptors(user.id, descriptors);
    });
    
    const faceMatcher = new faceapi.FaceMatcher(labeledDescriptors, 0.6);
    
    // Start detection loop
    attendanceInterval = setInterval(async () => {
        try {
            const detection = await faceapi
                .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor();
            
            // Clear canvas
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            if (detection) {
                // Draw detection box
                const resizedDetections = faceapi.resizeResults(detection, {
                    width: canvas.width,
                    height: canvas.height
                });
                
                faceapi.draw.drawDetections(canvas, resizedDetections);
                
                // Match face
                const bestMatch = faceMatcher.findBestMatch(detection.descriptor);
                
                if (bestMatch.label !== 'unknown') {
                    const userId = bestMatch.label;
                    const user = users.find(u => u.id === userId);
                    
                    if (user) {
                        // Check if already marked today
                        const todayKey = `${user.id}_${getTodayDate()}`;
                        
                        if (!markedToday.has(todayKey)) {
                            // Mark attendance
                            markAttendance(user);
                            markedToday.add(todayKey);
                        }
                        
                        // Draw label
                        const box = resizedDetections.detection.box;
                        const drawBox = new faceapi.draw.DrawBox(box, { 
                            label: `${user.name} (${user.role})` 
                        });
                        drawBox.draw(canvas);
                    }
                }
            }
        } catch (error) {
            console.error('❌ Detection error:', error);
        }
    }, 1000); // Check every second
}

function stopAttendance() {
    if (attendanceInterval) {
        clearInterval(attendanceInterval);
        attendanceInterval = null;
    }
    
    if (attendanceStream) {
        attendanceStream.getTracks().forEach(track => track.stop());
        attendanceStream = null;
    }
    
    const video = document.getElementById('attendanceVideo');
    video.srcObject = null;
    
    const canvas = document.getElementById('attendanceCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Toggle buttons
    document.getElementById('startAttendanceBtn').style.display = 'inline-block';
    document.getElementById('stopAttendanceBtn').style.display = 'none';
    
    showStatus('attendanceStatus', 'Face detection stopped.', 'info');
}

function markAttendance(user) {
    const now = new Date();
    const date = getTodayDate();
    const time = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
    
    const attendanceRecord = {
        userId: user.id,
        name: user.name,
        role: user.role,
        date: date,
        time: time,
        timestamp: now.toISOString()
    };
    
    // Save to logs
    const logs = getLogs();
    logs.push(attendanceRecord);
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
    
    // Show notification
    showAttendanceNotification(user.name, user.role, time);
    
    console.log(`✅ Attendance marked: ${user.name} (${user.role}) at ${time}`);
}

function showAttendanceNotification(name, role, time) {
    const notification = document.getElementById('attendanceNotification');
    notification.textContent = `✅ Attendance marked for ${name} (${role}) at ${time}`;
    notification.className = 'attendance-notification show ' + role.toLowerCase();
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 5000);
}

// ============================
// Logs Management
// ============================
function updateLogsTab() {
    const logs = getLogs();
    const studentLogs = logs.filter(log => log.role === 'Student');
    const staffLogs = logs.filter(log => log.role === 'Staff');
    
    // Update student table
    const studentBody = document.getElementById('studentLogsBody');
    studentBody.innerHTML = '';
    
    if (studentLogs.length === 0) {
        studentBody.innerHTML = '<tr><td colspan="4">No student attendance records</td></tr>';
    } else {
        studentLogs.reverse().forEach(log => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${log.name}</td>
                <td>${log.role}</td>
                <td>${log.date}</td>
                <td>${log.time}</td>
            `;
            studentBody.appendChild(row);
        });
    }
    
    // Update staff table
    const staffBody = document.getElementById('staffLogsBody');
    staffBody.innerHTML = '';
    
    if (staffLogs.length === 0) {
        staffBody.innerHTML = '<tr><td colspan="4">No staff attendance records</td></tr>';
    } else {
        staffLogs.reverse().forEach(log => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${log.name}</td>
                <td>${log.role}</td>
                <td>${log.date}</td>
                <td>${log.time}</td>
            `;
            staffBody.appendChild(row);
        });
    }
}

function exportLogsToCSV() {
    const logs = getLogs();
    
    if (logs.length === 0) {
        alert('No attendance records to export.');
        return;
    }
    
    // Create CSV content
    let csv = 'Name,Role,Date,Time\n';
    logs.forEach(log => {
        csv += `${log.name},${log.role},${log.date},${log.time}\n`;
    });
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_logs_${getTodayDate()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    console.log('✅ Logs exported to CSV');
}

// ============================
// Manage Data
// ============================
function updateManageTab() {
    const users = getUsers();
    const logs = getLogs();
    
    // Update users list
    const usersList = document.getElementById('usersList');
    usersList.innerHTML = '';
    
    if (users.length === 0) {
        usersList.innerHTML = '<p>No registered users.</p>';
    } else {
        users.forEach(user => {
            const userDiv = document.createElement('div');
            userDiv.className = 'user-item ' + user.role.toLowerCase();
            userDiv.innerHTML = `
                <strong>${user.name}</strong>
                <span>${user.age} years old</span>
                <span>• ${user.role}</span>
            `;
            usersList.appendChild(userDiv);
        });
    }
    
    // Update record count
    document.getElementById('recordCount').textContent = `${logs.length} attendance record(s)`;
    
    // Update system info
    document.getElementById('systemInfo').innerHTML = `
        <strong>Registered Users:</strong> ${users.length}<br>
        <strong>Total Logs:</strong> ${logs.length}<br>
        <strong>Storage:</strong> localStorage<br>
        <strong>Status:</strong> Offline-ready ✅
    `;
}

function clearUsers() {
    if (!confirm('Are you sure you want to delete all registered users? This cannot be undone.')) {
        return;
    }
    
    localStorage.removeItem(USERS_KEY);
    updateManageTab();
    alert('All users have been deleted.');
    console.log('🗑️ All users cleared');
}

function clearLogs() {
    if (!confirm('Are you sure you want to delete all attendance logs? This cannot be undone.')) {
        return;
    }
    
    localStorage.removeItem(LOGS_KEY);
    markedToday.clear();
    updateLogsTab();
    updateManageTab();
    alert('All attendance logs have been deleted.');
    console.log('🗑️ All logs cleared');
}

// ============================
// Utility Functions
// ============================
function getUsers() {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
}

function getLogs() {
    const data = localStorage.getItem(LOGS_KEY);
    return data ? JSON.parse(data) : [];
}

function getTodayDate() {
    const now = new Date();
    return now.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
    });
}

function updateMarkedToday() {
    const logs = getLogs();
    const today = getTodayDate();
    
    markedToday.clear();
    logs.forEach(log => {
        if (log.date === today) {
            markedToday.add(`${log.userId}_${log.date}`);
        }
    });
}

function showStatus(elementId, message, type) {
    const statusEl = document.getElementById(elementId);
    statusEl.textContent = message;
    statusEl.className = 'status-msg ' + type;
    
    if (type === 'success') {
        setTimeout(() => {
            statusEl.style.display = 'none';
        }, 5000);
    }
}

// ============================
// Cleanup on Page Unload
// ============================
window.addEventListener('beforeunload', () => {
    if (registerStream) {
        registerStream.getTracks().forEach(track => track.stop());
    }
    if (attendanceStream) {
        attendanceStream.getTracks().forEach(track => track.stop());
    }
    if (attendanceInterval) {
        clearInterval(attendanceInterval);
    }
});
