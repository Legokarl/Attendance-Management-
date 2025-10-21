"""
Face Recognition module for Attendance App
Handles face detection, encoding, and recognition using OpenCV and face_recognition
"""

import cv2
import face_recognition
import numpy as np
import pickle
from typing import Optional, Tuple, List


class FaceRecognitionSystem:
    """Face recognition system for user registration and identification"""
    
    def __init__(self):
        self.known_encodings = []
        self.known_ids = []
        self.known_names = []
        self.known_categories = []
    
    def load_users_from_db(self, users_data: List[Tuple]):
        """
        Load user face encodings from database
        
        Args:
            users_data: List of tuples (id, name, age, category, face_encoding)
        """
        self.known_encodings = []
        self.known_ids = []
        self.known_names = []
        self.known_categories = []
        
        for user_id, name, age, category, face_encoding_blob in users_data:
            face_encoding = pickle.loads(face_encoding_blob)
            self.known_encodings.append(face_encoding)
            self.known_ids.append(user_id)
            self.known_names.append(name)
            self.known_categories.append(category)
        
        print(f"Loaded {len(self.known_encodings)} users from database")
    
    def capture_and_encode_face(self) -> Optional[bytes]:
        """
        Capture a face from webcam and return its encoding
        
        Returns:
            Serialized face encoding or None if no face detected
        """
        cap = cv2.VideoCapture(0)
        
        if not cap.isOpened():
            print("Error: Could not open webcam")
            return None
        
        print("\nPosition your face in front of the camera...")
        print("Press SPACE to capture or ESC to cancel")
        
        face_encoding = None
        
        while True:
            ret, frame = cap.read()
            if not ret:
                print("Error: Failed to capture frame")
                break
            
            # Display frame
            display_frame = frame.copy()
            
            # Detect faces in the frame
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            face_locations = face_recognition.face_locations(rgb_frame)
            
            # Draw rectangles around faces
            for (top, right, bottom, left) in face_locations:
                cv2.rectangle(display_frame, (left, top), (right, bottom), (0, 255, 0), 2)
                cv2.putText(display_frame, "Face Detected", (left, top - 10),
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
            
            cv2.imshow('Face Registration - Press SPACE to capture', display_frame)
            
            key = cv2.waitKey(1) & 0xFF
            
            # Space key to capture
            if key == ord(' '):
                if len(face_locations) == 1:
                    # Encode the face
                    face_encodings = face_recognition.face_encodings(rgb_frame, face_locations)
                    if face_encodings:
                        face_encoding = face_encodings[0]
                        print("Face captured successfully!")
                        break
                elif len(face_locations) == 0:
                    print("No face detected! Please try again.")
                else:
                    print("Multiple faces detected! Please ensure only one face is visible.")
            
            # ESC key to cancel
            elif key == 27:
                print("Face capture cancelled")
                break
        
        cap.release()
        cv2.destroyAllWindows()
        
        if face_encoding is not None:
            # Serialize the encoding
            return pickle.dumps(face_encoding)
        return None
    
    def recognize_face(self, frame: np.ndarray, tolerance: float = 0.6) -> Optional[Tuple[int, str, str, Tuple]]:
        """
        Recognize a face in the given frame
        
        Args:
            frame: Video frame to analyze
            tolerance: Face comparison tolerance (lower is stricter)
        
        Returns:
            Tuple of (user_id, name, category, face_location) or None if no match
        """
        if len(self.known_encodings) == 0:
            return None
        
        # Convert to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Detect faces
        face_locations = face_recognition.face_locations(rgb_frame)
        face_encodings = face_recognition.face_encodings(rgb_frame, face_locations)
        
        for face_encoding, face_location in zip(face_encodings, face_locations):
            # Compare with known faces
            matches = face_recognition.compare_faces(self.known_encodings, face_encoding, tolerance=tolerance)
            face_distances = face_recognition.face_distance(self.known_encodings, face_encoding)
            
            if True in matches:
                # Get the best match
                best_match_index = np.argmin(face_distances)
                if matches[best_match_index]:
                    user_id = self.known_ids[best_match_index]
                    name = self.known_names[best_match_index]
                    category = self.known_categories[best_match_index]
                    return (user_id, name, category, face_location)
        
        return None
    
    def run_recognition_loop(self, on_face_recognized):
        """
        Run continuous face recognition from webcam
        
        Args:
            on_face_recognized: Callback function(user_id, name, category) when face is recognized
        """
        cap = cv2.VideoCapture(0)
        
        if not cap.isOpened():
            print("Error: Could not open webcam")
            return
        
        print("\nFace Recognition Active - Press ESC to exit")
        
        # Track recently recognized faces to avoid duplicate attendance
        recently_recognized = set()
        frame_count = 0
        
        while True:
            ret, frame = cap.read()
            if not ret:
                print("Error: Failed to capture frame")
                break
            
            # Process every 5th frame for better performance
            if frame_count % 5 == 0:
                result = self.recognize_face(frame)
                
                if result:
                    user_id, name, category, (top, right, bottom, left) = result
                    
                    # Draw rectangle and label
                    cv2.rectangle(frame, (left, top), (right, bottom), (0, 255, 0), 2)
                    cv2.rectangle(frame, (left, bottom - 35), (right, bottom), (0, 255, 0), cv2.FILLED)
                    cv2.putText(frame, f"{name} ({category})", (left + 6, bottom - 6),
                               cv2.FONT_HERSHEY_DUPLEX, 0.6, (255, 255, 255), 1)
                    
                    # Call callback if this is a new recognition
                    if user_id not in recently_recognized:
                        on_face_recognized(user_id, name, category)
                        recently_recognized.add(user_id)
                        
                        # Clear the set after 50 frames (~10 seconds) to allow re-recognition
                        if len(recently_recognized) > 10:
                            recently_recognized.clear()
            
            frame_count += 1
            
            # Display attendance info
            cv2.putText(frame, "Face Recognition Attendance System", (10, 30),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            cv2.putText(frame, "Press ESC to exit", (10, 60),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
            
            cv2.imshow('Face Recognition - Press ESC to exit', frame)
            
            # ESC key to exit
            if cv2.waitKey(1) & 0xFF == 27:
                break
        
        cap.release()
        cv2.destroyAllWindows()
