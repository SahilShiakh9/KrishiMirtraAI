import tensorflow as tf

print("Loading Keras model...")
model = tf.keras.models.load_model("plant_disease_recog_model_pwp.keras")

print("Converting to TFLite...")
converter = tf.lite.TFLiteConverter.from_keras_model(model)

converter.optimizations = [tf.lite.Optimize.DEFAULT]

tflite_model = converter.convert()

with open("model_converted.tflite", "wb") as f:
    f.write(tflite_model)

print("✅ model.tflite created successfully!")