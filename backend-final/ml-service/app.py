import numpy as np
import tensorflow as tf
import json
import cv2
from flask import Flask, request, jsonify
from flask_cors import CORS

# ✅ Correct import for EfficientNetV2
from tensorflow.keras.applications.efficientnet_v2 import preprocess_input

app = Flask(__name__)
CORS(app)

print("📦 Loading TFLite model...")

# ✅ Load TFLite model
interpreter = tf.lite.Interpreter(model_path="model_converted.tflite")
interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

# ✅ Get model input size dynamically
input_shape = input_details[0]['shape']
IMG_SIZE = input_shape[1]

print("🧠 Model input shape:", input_shape)

# ✅ Load class data
with open("classes.json", "r") as f:
    class_data = json.load(f)

print("✅ Classes loaded:", len(class_data))


# ✅ Image preprocessing
def preprocess_image(image):
    img = cv2.resize(image, (IMG_SIZE, IMG_SIZE))
    img = img.astype("float32") 

    # EfficientNet preprocessing
    img = preprocess_input(img)

    img = np.expand_dims(img, axis=0)
    return img


@app.route("/predict", methods=["POST"])
def predict():
    try:
        file = request.files.get("file") or request.files.get("image")

        if file is None:
            return jsonify({
                "success": False,
                "error": "No image uploaded"
            }), 400

        # ✅ Convert image
        file_bytes = np.frombuffer(file.read(), np.uint8)
        img = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)

        if img is None:
            return jsonify({
                "success": False,
                "error": "Invalid image"
            }), 400

        img = preprocess_image(img)

        # ✅ Run inference
        interpreter.set_tensor(
            input_details[0]['index'],
            img.astype(input_details[0]['dtype'])
        )

        interpreter.invoke()

        predictions = interpreter.get_tensor(output_details[0]['index'])[0]

        pred_index = int(np.argmax(predictions))
        confidence = float(np.max(predictions))

        print("Prediction index:", pred_index)
        print("Confidence:", confidence)

        if pred_index >= len(class_data):
            return jsonify({
                "success": False,
                "error": "Prediction index out of range"
            }), 500

        result = class_data[pred_index]

        # ✅ Format output (IMPORTANT FIX)
        raw_name = result["name"]

        if "___" in raw_name:
            plant, disease = raw_name.split("___")
        else:
            plant, disease = raw_name, ""

        disease = disease.replace("_", " ")

        # Handle healthy case
        if "healthy" in disease.lower():
            disease = "Healthy"

        # ✅ Confidence threshold
        if confidence < 0.6:
            return jsonify({
                "success": False,
                "error": "Unknown image",
                "confidence": confidence
            })

        return jsonify({
            "success": True,
            "plant": plant,
            "disease": disease,
            "cause": result["cause"],
            "cure": result["cure"],
            "confidence": confidence
        })

    except Exception as e:
        print("Prediction error:", str(e))
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


# ✅ Health check
@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ML service running"
    })


# ✅ Home route
@app.route("/")
def home():
    return jsonify({
        "message": "🌿 Plant Disease Detection API Running"
    })


if __name__ == "__main__":
    print("🚀 ML Service Starting...")
    print("📡 Server running at http://localhost:5001")
    app.run(host="0.0.0.0", port=5001, debug=True)