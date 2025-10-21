# Face Recognition Attendance System

A local Face Recognition Attendance App built with Python, OpenCV, and SQLite that automatically tracks attendance using facial recognition technology.

## Features

- **User Registration**: Register users with their face, name, and age
- **Automatic Attendance**: Automatically mark attendance when a registered face is detected
- **Smart Categorization**: 
  - Students (age < 25)
  - Staff (age ≥ 25)
- **Attendance Records**: View and filter attendance logs by category
- **Real-time Recognition**: Live face detection and recognition via webcam
- **Local Database**: All data stored locally in SQLite database

## Requirements

- Python 3.7+
- Webcam
- Operating System: Linux, macOS, or Windows

## Installation

1. **Clone or download this repository**

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

   **Note for Linux users**: You may need to install additional dependencies for dlib:
   ```bash
   sudo apt-get update
   sudo apt-get install build-essential cmake
   sudo apt-get install libopenblas-dev liblapack-dev
   sudo apt-get install libx11-dev libgtk-3-dev
   ```

   **Note for macOS users**: Install cmake first:
   ```bash
   brew install cmake
   ```

3. **Verify webcam access**: Ensure your webcam is connected and accessible

## Usage

### Starting the Application

Run the main application:
```bash
python main.py
```

### Main Menu Options

1. **Register New User**
   - Enter user's name and age
   - Position face in front of webcam
   - Press SPACE to capture face
   - System automatically categorizes as Student (<25) or Staff (≥25)

2. **Mark Attendance (Face Recognition)**
   - Activates webcam for face recognition
   - Automatically detects and recognizes registered faces
   - Marks attendance when face is recognized
   - Prevents duplicate attendance for the same day

3. **View Attendance Records**
   - View all attendance records
   - Filter by Student or Staff category
   - View today's attendance summary

4. **View Registered Users**
   - List all registered users
   - Shows user ID, name, age, category, and registration date

5. **Exit**
   - Close the application

## Project Structure

```
.
├── main.py                      # Main application interface
├── database.py                  # SQLite database operations
├── face_recognition_module.py   # Face detection and recognition
├── requirements.txt             # Python dependencies
├── README.md                    # Documentation
└── attendance.db               # SQLite database (created on first run)
```

## How It Works

### Face Registration
1. User provides name and age
2. System captures face image from webcam
3. Face encoding is generated using face_recognition library
4. Encoding is stored in SQLite database with user details
5. User is categorized as Student or Staff based on age

### Face Recognition & Attendance
1. System loads all registered face encodings from database
2. Webcam captures live video feed
3. Each frame is analyzed for faces
4. Detected faces are compared with registered encodings
5. When match is found, attendance is automatically marked
6. System prevents duplicate attendance for the same day

### Categorization Logic
- **Student**: Age < 25 years
- **Staff**: Age ≥ 25 years

## Database Schema

### Users Table
- `id`: Unique user identifier
- `name`: User's name
- `age`: User's age
- `category`: Student or Staff
- `face_encoding`: Serialized face encoding (BLOB)
- `registered_at`: Registration timestamp

### Attendance Table
- `id`: Unique attendance record identifier
- `user_id`: Reference to user
- `timestamp`: Attendance timestamp
- `category`: Student or Staff (for quick filtering)

## Tips for Best Results

1. **Good Lighting**: Ensure adequate lighting for face capture
2. **Clear View**: Face should be clearly visible and centered
3. **One Person**: Only one face should be visible during registration
4. **Consistent Position**: Face recognition works best at similar angles
5. **Quality Webcam**: Use a decent quality webcam for better accuracy

## Troubleshooting

### Webcam Not Working
- Check webcam permissions
- Ensure no other application is using the webcam
- Try a different USB port

### Face Not Detected
- Improve lighting conditions
- Move closer to the camera
- Ensure face is clearly visible

### Installation Issues
- Make sure Python 3.7+ is installed
- On Linux, install cmake and development libraries
- Consider using a virtual environment

### Poor Recognition Accuracy
- Re-register user with better quality image
- Adjust `tolerance` parameter in `recognize_face()` method
- Ensure consistent lighting between registration and recognition

## Technologies Used

- **Python 3**: Core programming language
- **OpenCV**: Computer vision and image processing
- **face_recognition**: Face detection and recognition (built on dlib)
- **SQLite**: Local database for storing user and attendance data
- **NumPy**: Numerical operations for face encodings

## Security & Privacy

- All data is stored locally on your machine
- No data is sent to external servers
- Face encodings are stored as binary data in the database
- Delete the `attendance.db` file to reset all data

## Future Enhancements

Potential features for future versions:
- Export attendance to CSV/Excel
- Email notifications for attendance
- Multi-camera support
- Face anti-spoofing
- Web-based dashboard
- Attendance reports and analytics

## License

This project is provided as-is for educational and practical use.

## Support

For issues or questions, please check:
- Webcam is properly connected
- All dependencies are installed
- Python version is 3.7 or higher
