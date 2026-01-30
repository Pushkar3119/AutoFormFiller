import base64
import json
import os

# CONFIGURATION
# -----------------------------
IMAGE_FOLDER = "student_documents"  # Folder where you keep images
OUTPUT_FILE = "student_data.json"

# SAMPLE STUDENT DATA
# In a real scenario, you might read this from an Excel file
student = {
    "firstName": "Amit",
    "lastName": "Patil",
    "email": "amit@example.com",
    "mobile": "9999999999",
    "gender": "Male",
    "state": "NCR",
    "city": "Delhi"
}

def image_to_base64(path):
    """Converts an image file to a Base64 string."""
    try:
        with open(path, "rb") as image_file:
            encoded_string = base64.b64encode(image_file.read()).decode('utf-8')
            # Determine extension for correct MIME type
            ext = os.path.splitext(path)[1].lower().replace('.', '')
            if ext == "jpg": ext = "jpeg"
            return f"data:image/{ext};base64,{encoded_string}"
    except Exception as e:
        print(f"Error processing {path}: {e}")
        return None

# MAIN LOGIC
# -----------------------------
print("Processing images...")

# 1. Look for Photo
photo_path = os.path.join(IMAGE_FOLDER, "amit_photo.jpg")
if os.path.exists(photo_path):
    student["photoBase64"] = image_to_base64(photo_path)
    print("✅ Photo converted!")
else:
    print("❌ Photo not found!")

# 2. Look for Signature
sign_path = os.path.join(IMAGE_FOLDER, "amit_sign.jpg")
if os.path.exists(sign_path):
    student["signatureBase64"] = image_to_base64(sign_path)
    print("✅ Signature converted!")

# 3. Save to JSON
with open(OUTPUT_FILE, "w") as json_file:
    json.dump(student, json_file, indent=4)

print(f"🎉 Success! Data saved to {OUTPUT_FILE}")
print("Copy the content of that file into your Extension.")