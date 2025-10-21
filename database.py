"""
Database module for Face Recognition Attendance App
Handles SQLite database operations for users and attendance records
"""

import sqlite3
from datetime import datetime
from typing import List, Tuple, Optional
import os

DB_PATH = "attendance.db"


def init_database():
    """Initialize the database with required tables"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            age INTEGER NOT NULL,
            category TEXT NOT NULL,
            face_encoding BLOB NOT NULL,
            registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Attendance table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            category TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')
    
    conn.commit()
    conn.close()
    print("Database initialized successfully!")


def register_user(name: str, age: int, face_encoding: bytes) -> int:
    """
    Register a new user with their face encoding
    
    Args:
        name: User's name
        age: User's age
        face_encoding: Serialized face encoding
    
    Returns:
        user_id: ID of the newly registered user
    """
    category = "Student" if age < 25 else "Staff"
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO users (name, age, category, face_encoding)
        VALUES (?, ?, ?, ?)
    ''', (name, age, category, face_encoding))
    
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    print(f"User registered: {name} (ID: {user_id}, Category: {category})")
    return user_id


def get_all_users() -> List[Tuple]:
    """
    Get all registered users
    
    Returns:
        List of tuples containing user data
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('SELECT id, name, age, category, face_encoding FROM users')
    users = cursor.fetchall()
    
    conn.close()
    return users


def mark_attendance(user_id: int, category: str) -> bool:
    """
    Mark attendance for a user
    
    Args:
        user_id: ID of the user
        category: Student or Staff
    
    Returns:
        True if attendance marked successfully, False if already marked today
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Check if attendance already marked today
    today = datetime.now().date()
    cursor.execute('''
        SELECT id FROM attendance 
        WHERE user_id = ? 
        AND DATE(timestamp) = ?
    ''', (user_id, today))
    
    if cursor.fetchone():
        conn.close()
        return False
    
    # Mark attendance
    cursor.execute('''
        INSERT INTO attendance (user_id, category)
        VALUES (?, ?)
    ''', (user_id, category))
    
    conn.commit()
    conn.close()
    return True


def get_attendance_by_category(category: str = None) -> List[Tuple]:
    """
    Get attendance records, optionally filtered by category
    
    Args:
        category: Optional category filter (Student/Staff)
    
    Returns:
        List of tuples containing attendance data
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    if category:
        cursor.execute('''
            SELECT a.id, u.name, u.age, a.category, a.timestamp
            FROM attendance a
            JOIN users u ON a.user_id = u.id
            WHERE a.category = ?
            ORDER BY a.timestamp DESC
        ''', (category,))
    else:
        cursor.execute('''
            SELECT a.id, u.name, u.age, a.category, a.timestamp
            FROM attendance a
            JOIN users u ON a.user_id = u.id
            ORDER BY a.timestamp DESC
        ''')
    
    records = cursor.fetchall()
    conn.close()
    return records


def get_today_attendance() -> dict:
    """
    Get today's attendance summary by category
    
    Returns:
        Dictionary with Student and Staff counts
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    today = datetime.now().date()
    
    cursor.execute('''
        SELECT category, COUNT(*) as count
        FROM attendance
        WHERE DATE(timestamp) = ?
        GROUP BY category
    ''', (today,))
    
    results = cursor.fetchall()
    conn.close()
    
    summary = {"Student": 0, "Staff": 0}
    for category, count in results:
        summary[category] = count
    
    return summary
