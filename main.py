"""
Face Recognition Attendance App
Main application interface
"""

import os
import sys
from datetime import datetime
import database
from face_recognition_module import FaceRecognitionSystem


def clear_screen():
    """Clear the terminal screen"""
    os.system('clear' if os.name != 'nt' else 'cls')


def print_header():
    """Print application header"""
    clear_screen()
    print("=" * 60)
    print(" " * 10 + "FACE RECOGNITION ATTENDANCE SYSTEM")
    print("=" * 60)
    print()


def register_new_user():
    """Register a new user with face capture"""
    print_header()
    print(">>> USER REGISTRATION <<<\n")
    
    # Get user details
    name = input("Enter name: ").strip()
    if not name:
        print("Name cannot be empty!")
        return
    
    try:
        age = int(input("Enter age: ").strip())
        if age < 1 or age > 120:
            print("Invalid age!")
            return
    except ValueError:
        print("Invalid age! Please enter a number.")
        return
    
    # Capture face
    print("\nPreparing to capture face...")
    face_system = FaceRecognitionSystem()
    face_encoding = face_system.capture_and_encode_face()
    
    if face_encoding:
        # Save to database
        user_id = database.register_user(name, age, face_encoding)
        category = "Student" if age < 25 else "Staff"
        print(f"\n✓ User registered successfully!")
        print(f"  Name: {name}")
        print(f"  Age: {age}")
        print(f"  Category: {category}")
        print(f"  User ID: {user_id}")
    else:
        print("\n✗ Failed to capture face. Registration cancelled.")
    
    input("\nPress Enter to continue...")


def mark_attendance_mode():
    """Run face recognition for attendance marking"""
    print_header()
    print(">>> ATTENDANCE MARKING MODE <<<\n")
    
    # Load all users from database
    users_data = database.get_all_users()
    
    if not users_data:
        print("No users registered yet!")
        print("Please register users first before marking attendance.")
        input("\nPress Enter to continue...")
        return
    
    # Initialize face recognition system
    face_system = FaceRecognitionSystem()
    face_system.load_users_from_db(users_data)
    
    print(f"Loaded {len(users_data)} registered users")
    print("\nStarting face recognition...")
    print("Position yourself in front of the camera")
    print("Attendance will be marked automatically when your face is recognized")
    
    def on_face_recognized(user_id, name, category):
        """Callback when a face is recognized"""
        success = database.mark_attendance(user_id, category)
        if success:
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            print(f"\n✓ Attendance Marked: {name} ({category}) at {timestamp}")
        else:
            print(f"\n⚠ Attendance already marked today for: {name}")
    
    # Run recognition loop
    face_system.run_recognition_loop(on_face_recognized)


def view_attendance_records():
    """View attendance records"""
    print_header()
    print(">>> ATTENDANCE RECORDS <<<\n")
    
    print("1. View All Attendance")
    print("2. View Student Attendance")
    print("3. View Staff Attendance")
    print("4. View Today's Summary")
    print("5. Back to Main Menu")
    
    choice = input("\nSelect option: ").strip()
    
    print()
    
    if choice == '1':
        records = database.get_attendance_by_category()
        print("ALL ATTENDANCE RECORDS:")
        print("-" * 80)
        print(f"{'ID':<5} {'Name':<20} {'Age':<5} {'Category':<10} {'Timestamp':<20}")
        print("-" * 80)
        for record in records:
            rec_id, name, age, category, timestamp = record
            print(f"{rec_id:<5} {name:<20} {age:<5} {category:<10} {timestamp:<20}")
        print(f"\nTotal Records: {len(records)}")
    
    elif choice == '2':
        records = database.get_attendance_by_category("Student")
        print("STUDENT ATTENDANCE RECORDS:")
        print("-" * 80)
        print(f"{'ID':<5} {'Name':<20} {'Age':<5} {'Category':<10} {'Timestamp':<20}")
        print("-" * 80)
        for record in records:
            rec_id, name, age, category, timestamp = record
            print(f"{rec_id:<5} {name:<20} {age:<5} {category:<10} {timestamp:<20}")
        print(f"\nTotal Student Records: {len(records)}")
    
    elif choice == '3':
        records = database.get_attendance_by_category("Staff")
        print("STAFF ATTENDANCE RECORDS:")
        print("-" * 80)
        print(f"{'ID':<5} {'Name':<20} {'Age':<5} {'Category':<10} {'Timestamp':<20}")
        print("-" * 80)
        for record in records:
            rec_id, name, age, category, timestamp = record
            print(f"{rec_id:<5} {name:<20} {age:<5} {category:<10} {timestamp:<20}")
        print(f"\nTotal Staff Records: {len(records)}")
    
    elif choice == '4':
        summary = database.get_today_attendance()
        today = datetime.now().strftime("%Y-%m-%d")
        print(f"TODAY'S ATTENDANCE SUMMARY ({today}):")
        print("-" * 40)
        print(f"Students Present: {summary['Student']}")
        print(f"Staff Present: {summary['Staff']}")
        print(f"Total Present: {summary['Student'] + summary['Staff']}")
        print("-" * 40)
    
    elif choice == '5':
        return
    
    else:
        print("Invalid option!")
    
    input("\nPress Enter to continue...")


def view_registered_users():
    """View all registered users"""
    print_header()
    print(">>> REGISTERED USERS <<<\n")
    
    users = database.get_all_users()
    
    if not users:
        print("No users registered yet!")
    else:
        print(f"{'ID':<5} {'Name':<20} {'Age':<5} {'Category':<10} {'Registered At':<20}")
        print("-" * 70)
        
        import sqlite3
        conn = sqlite3.connect(database.DB_PATH)
        cursor = conn.cursor()
        cursor.execute('SELECT id, name, age, category, registered_at FROM users')
        users_full = cursor.fetchall()
        conn.close()
        
        for user_id, name, age, category, registered_at in users_full:
            print(f"{user_id:<5} {name:<20} {age:<5} {category:<10} {registered_at:<20}")
        
        print(f"\nTotal Users: {len(users_full)}")
    
    input("\nPress Enter to continue...")


def main_menu():
    """Display main menu and handle user input"""
    while True:
        print_header()
        print("MAIN MENU:\n")
        print("1. Register New User")
        print("2. Mark Attendance (Face Recognition)")
        print("3. View Attendance Records")
        print("4. View Registered Users")
        print("5. Exit")
        
        choice = input("\nSelect option (1-5): ").strip()
        
        if choice == '1':
            register_new_user()
        elif choice == '2':
            mark_attendance_mode()
        elif choice == '3':
            view_attendance_records()
        elif choice == '4':
            view_registered_users()
        elif choice == '5':
            print("\nThank you for using Face Recognition Attendance System!")
            print("Goodbye!")
            sys.exit(0)
        else:
            print("\nInvalid option! Please select 1-5.")
            input("Press Enter to continue...")


def main():
    """Main application entry point"""
    # Initialize database
    database.init_database()
    
    # Show welcome message
    print_header()
    print("Welcome to Face Recognition Attendance System!")
    print("\nThis system allows you to:")
    print("  • Register users with their face, name, and age")
    print("  • Automatically mark attendance using face recognition")
    print("  • Categorize users as Students (<25) or Staff (≥25)")
    print("\nMake sure your webcam is connected and working.")
    
    input("\nPress Enter to continue...")
    
    # Start main menu
    main_menu()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nApplication terminated by user.")
        sys.exit(0)
    except Exception as e:
        print(f"\nAn error occurred: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
