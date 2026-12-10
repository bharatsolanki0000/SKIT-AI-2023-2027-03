
import cv2
import json
import time
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import load_model
import os

MODEL_PATH = 'best_engagement_model.keras'
MAPPING_PATH = 'class_mapping.json'
IMG_SIZE = (96, 96)

# Prediction interval in seconds
PREDICTION_INTERVAL = 3

if not os.path.exists(MODEL_PATH) or not os.path.exists(MAPPING_PATH):
    raise FileNotFoundError("Model or mapping not found!")

print("Loading model...")
model = load_model(MODEL_PATH)

with open(MAPPING_PATH, 'r') as f:
    mapping = json.load(f)
    class_names = [mapping[str(i)] for i in range(len(mapping))]

face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades +
    'haarcascade_frontalface_default.xml'
)

cap = cv2.VideoCapture(0)

if not cap.isOpened():
    raise IOError("Cannot open webcam")

# FPS variables
prev_time = 0
fps = 0

# Prediction variables
last_prediction_time = None
class_name = "Detecting..."
confidence = 0.0

print("Starting webcam... Press 'q' to quit.")

while True:

    ret, frame = cap.read()

    if not ret:
        break

    current_time = time.monotonic()

    # Calculate FPS
    fps = 1 / (current_time - prev_time) if prev_time > 0 else 0
    prev_time = current_time

    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

    faces = face_cascade.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(60, 60)
    )

    if len(faces) > 0:

        # Select the largest detected face
        x, y, w, h = max(
            faces, key=lambda box: box[2] * box[3]
        )

        # Predict only after the specified interval
        if (last_prediction_time is None or
            current_time - last_prediction_time >= PREDICTION_INTERVAL):

            face_img = frame[y:y+h, x:x+w]

            face_resized = cv2.resize(face_img, IMG_SIZE)

            face_rgb = cv2.cvtColor(
                face_resized, cv2.COLOR_BGR2RGB
            )

            face_batch = np.expand_dims(
                face_rgb.astype('float32'), axis=0
            )

            # Model prediction
            preds = model.predict(face_batch, verbose=0)[0]

            class_idx = np.argmax(preds)
            confidence = preds[class_idx]
            class_name = class_names[class_idx]

            last_prediction_time = time.monotonic()

            print(f"Prediction: {class_name} ({confidence:.2f})")

        # Bounding box color
        color = (
            (0, 255, 0)
            if "Engaged" in class_name or class_name == "Focused"
            else (0, 0, 255)
        )

        cv2.rectangle(
            frame, (x, y), (x+w, y+h), color, 2
        )

        label = f"{class_name} ({confidence:.2f})"

        cv2.putText(
            frame, label, (x, max(20, y-10)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7, color, 2
        )

        # Countdown until next prediction
        remaining_time = max(
            0,
            PREDICTION_INTERVAL -
            (time.monotonic() - last_prediction_time)
        )

        cv2.putText(
            frame,
            f"Next prediction: {remaining_time:.1f}s",
            (10, 65),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7, (0, 255, 255), 2
        )

    else:

        # Reset prediction when no face is detected
        last_prediction_time = None
        class_name = "Detecting..."
        confidence = 0.0

        cv2.putText(
            frame, "No face detected", (10, 65),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7, (0, 0, 255), 2
        )

    # Display FPS
    cv2.putText(
        frame, f"FPS: {fps:.1f}", (10, 30),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.7, (255, 255, 0), 2
    )

    cv2.imshow('Real-time Engagement Detection', frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()

print("Quit successfully.")
