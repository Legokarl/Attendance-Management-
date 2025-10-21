# Quick Setup Guide

## Step-by-Step Installation

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

Or with pip3:
```bash
pip3 install -r requirements.txt
```

### 2. Run the Application

```bash
python main.py
```

Or with python3:
```bash
python3 main.py
```

## First-Time Usage

### Register Your First User

1. Select option `1` from the main menu
2. Enter the user's name (e.g., "John Doe")
3. Enter the user's age (e.g., 22 for Student, 30 for Staff)
4. Position your face in front of the webcam
5. Press `SPACE` when ready to capture
6. User is registered and categorized automatically

### Mark Attendance

1. Select option `2` from the main menu
2. Position yourself in front of the webcam
3. Wait for the system to recognize your face
4. Attendance is marked automatically
5. Press `ESC` to exit recognition mode

### View Records

1. Select option `3` from the main menu
2. Choose the type of records to view:
   - All attendance
   - Student attendance only
   - Staff attendance only
   - Today's summary

## Common Issues

### Issue: "Could not open webcam"
**Solution**: 
- Check if webcam is connected
- Close other applications using the webcam
- Grant webcam permissions to your terminal/IDE

### Issue: "No face detected"
**Solution**:
- Ensure proper lighting
- Face the camera directly
- Move closer to the webcam

### Issue: Installation fails on dlib
**Solution** (Linux):
```bash
sudo apt-get install build-essential cmake
sudo apt-get install libopenblas-dev liblapack-dev
```

**Solution** (macOS):
```bash
brew install cmake
```

## Database Location

The SQLite database `attendance.db` is created in the same directory as the application.

To reset the database, simply delete `attendance.db` and restart the application.

## Test the System

1. Register 2-3 test users with different ages
2. Test the attendance marking feature
3. View the attendance records
4. Check the categorization (Student vs Staff)
