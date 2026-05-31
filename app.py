from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import os

# -------------------- APP SETUP --------------------
app = Flask(__name__)

CORS(
    app,
    resources={r"/*": {"origins": "http://localhost:5173"}},
    supports_credentials=True
)

# -------------------- PATHS --------------------
BASE_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(BASE_DIR, "model.tflite")
CLASS_PATH = os.path.join(BASE_DIR, "class_names.txt")

# -------------------- LOAD CLASS NAMES --------------------
with open(CLASS_PATH, "r") as f:
    class_names = [line.strip() for line in f.readlines()]

NUM_CLASSES = len(class_names)
print(f"✅ Loaded {NUM_CLASSES} classes")

# -------------------- LOAD MODEL (FIXED BATCH MODEL) --------------------
interpreter = tf.lite.Interpreter(model_path=MODEL_PATH)
interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

BATCH_SIZE, HEIGHT, WIDTH, CHANNELS = input_details[0]["shape"]

print("✅ Model input shape:", input_details[0]["shape"])
print("✅ Model output shape:", output_details[0]["shape"])

# -------------------- IMAGE PREPROCESS --------------------
def preprocess_image(image):
    image = image.resize((WIDTH, HEIGHT))
    image = np.array(image, dtype=np.float32) / 255.0
    return image

# -------------------- HEALTH CHECK --------------------
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200

# -------------------- PREDICT API --------------------
@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({
            "success": False,
            "error": "No image uploaded"
        }), 400

    try:
        # Load image
        image = Image.open(request.files["image"]).convert("RGB")
        img = preprocess_image(image)

        # Create batch of 32 (model requirement)
        batch = np.zeros((BATCH_SIZE, HEIGHT, WIDTH, CHANNELS), dtype=np.float32)
        batch[0] = img

        # Run inference
        interpreter.set_tensor(input_details[0]["index"], batch)
        interpreter.invoke()

        output = interpreter.get_tensor(output_details[0]["index"])

        prediction_vector = output[0]
        idx = int(np.argmax(prediction_vector))
        confidence = float(np.max(prediction_vector))

        # Safety check
        if idx >= NUM_CLASSES:
            return jsonify({
                "success": False,
                "error": "Prediction index out of class range"
            }), 500

        # Confidence threshold (important for wrong images)
        if confidence < 0.70:
            return jsonify({
                "success": True,
                "prediction": "Uncertain - Image may not be a plant leaf",
                "confidence": confidence
            })

        # Format class name nicely
        prediction = class_names[idx].replace("___", " : ").replace("_", " ")

        return jsonify({
            "success": True,
            "prediction": prediction,
            "confidence": confidence
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

# -------------------- RUN SERVER --------------------
if __name__ == "__main__":
    app.run(port=5001, debug=True)
