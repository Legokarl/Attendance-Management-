# 📸 Face Recognition Attendance System

A browser-based face recognition attendance system using HTML, CSS, and JavaScript. No backend or Python required - runs completely offline in your browser!

## ✨ Features

- **Camera Selection**: Choose any available camera (webcam, USB camera, mobile rear camera)
- **Face Registration**: Register faces with automatic role assignment
- **Auto Role Assignment**: 
  - Students: age < 25 👨‍🎓
  - Staff: age ≥ 25 👔
- **Face Recognition**: Automatic face detection and attendance marking
- **Once-per-Day Attendance**: Each person can only mark attendance once per day
- **Offline Storage**: All data stored locally using localStorage
- **Export Logs**: Download attendance records as CSV
- **Modern UI**: Beautiful glass-morphism design with smooth animations

## 🚀 How to Run

1. **Open the Application**
   - Simply open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari)
   - Or use a local server:
     ```bash
     python -m http.server 8000
     # Then visit http://localhost:8000
     ```

2. **Allow Camera Access**
   - When prompted, click "Allow" to grant camera permissions
   - The browser needs camera access for face registration and detection

3. **Register Faces**
   - Go to the **Register** tab
   - Select your preferred camera from the dropdown
   - Enter **Name** and **Age**
   - The role (Student/Staff) will be assigned automatically based on age
   - Click **"Capture & Register Face"**
   - Position your face clearly in the camera view
   - Wait for the success message

4. **Mark Attendance**
   - Go to the **Attendance** tab
   - Select your camera
   - Click **"Start Face Detection"**
   - The system will automatically recognize registered faces
   - When a face is detected, attendance is marked automatically
   - You'll see a notification with the person's name, role, and time
   - Each person can only mark attendance once per day

5. **View Logs**
   - Go to the **Logs** tab
   - View attendance records separated by Students and Staff
   - Click **"Export as CSV"** to download the records

6. **Manage Data**
   - Go to the **Manage** tab
   - View all registered users
   - Clear users or attendance logs if needed
   - View system information

## 📋 Requirements

- Modern web browser (Chrome 60+, Firefox 60+, Safari 11+, Edge 79+)
- Webcam or any camera device
- Internet connection (only for initial load of face-api.js library)
- Once loaded, works completely offline

## 🔧 Technical Details

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Face Detection Library**: face-api.js v0.22.2
- **APIs Used**: 
  - `navigator.mediaDevices.getUserMedia()` - Camera access
  - `navigator.mediaDevices.enumerateDevices()` - Camera listing
- **Storage**: localStorage (client-side)
- **Models**: TinyFaceDetector, FaceLandmark68Net, FaceRecognitionNet, AgeGenderNet

## 📱 Camera Support

The system supports:
- Built-in webcams (laptops)
- External USB cameras
- Mobile phone cameras (front and rear)
- Any camera accessible via WebRTC

## 🎨 UI Design

- Soft blue/purple gradient theme
- Glass-morphism cards
- Responsive design (mobile-friendly)
- Smooth animations and transitions
- Circular video preview
- Color-coded roles (blue for students, purple for staff)

## 📊 Data Storage

All data is stored locally in your browser's localStorage:
- **Registered Users**: Name, age, role, face descriptor, registration date
- **Attendance Logs**: User ID, name, role, date, time, timestamp

No data is sent to any server - everything stays on your device!

## 🔒 Privacy

- All processing happens locally in your browser
- No images are stored - only mathematical face descriptors
- No data is transmitted to any server
- Face data never leaves your device

## 🐛 Troubleshooting

**Camera not working?**
- Make sure you granted camera permissions
- Try refreshing the page
- Check if another application is using the camera
- Try selecting a different camera from the dropdown

**Face not detected?**
- Ensure good lighting
- Position your face clearly in front of the camera
- Remove glasses or hats if possible
- Wait a few seconds for the models to load

**Models not loading?**
- Check your internet connection (needed for first load)
- Clear browser cache and refresh
- Try a different browser

## 📝 License

This project is provided as-is for educational and commercial use.

## 🙏 Credits

- **face-api.js**: Vladimir Mandic (@vladmandic) - Face detection and recognition library
- Built with ❤️ for easy, offline attendance tracking

---

**Enjoy your offline face recognition attendance system! 🎉**
