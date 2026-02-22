from flask import Flask, render_template, request, jsonify
from nlp_logic import detect_intent, extract_datetime
from datetime import datetime
import json

app = Flask(__name__)

# -----------------------
# Home
# -----------------------
@app.route("/")
def index():
    return render_template("index.html")


# -----------------------
# Process Text
# -----------------------
@app.route("/process", methods=["POST"])
def process_text():
    data = request.get_json()
    text = data.get("text", "")

    intent = detect_intent(text)
    date, time = extract_datetime(text)

    result = {
    "text": text,
    "intent": intent,
    "date": date,
    "time": time,
    "completed": False,
    "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    save_to_json(result)
    return jsonify(result)


# -----------------------
# Get All Data
# -----------------------
@app.route("/data", methods=["GET"])
def get_data():
    try:
        with open("data.json", "r") as f:
            data = json.load(f)
    except:
        data = []

    return jsonify(data)


# -----------------------
# DELETE ITEM  (🔥 THIS IS CRITICAL)
# -----------------------
@app.route("/delete/<int:index>", methods=["DELETE"])
def delete_item(index):
    try:
        with open("data.json", "r") as f:
            data = json.load(f)
    except:
        return jsonify({"error": "No data"}), 400

    if 0 <= index < len(data):
        deleted = data.pop(index)
    else:
        return jsonify({"error": "Invalid index"}), 400

    with open("data.json", "w") as f:
        json.dump(data, f, indent=2)

    return jsonify({"status": "deleted", "item": deleted})


# -----------------------
# Save Helper
# -----------------------
def save_to_json(entry):
    try:
        with open("data.json", "r") as f:
            data = json.load(f)
    except:
        data = []

    data.append(entry)

    with open("data.json", "w") as f:
        json.dump(data, f, indent=2)

@app.route("/edit/<int:index>", methods=["PUT"])
def edit_item(index):
    data = request.get_json()
    new_text = data.get("text")

    with open("data.json","r") as f:
        items = json.load(f)

    if 0 <= index < len(items):
        items[index]["text"] = new_text

    with open("data.json","w") as f:
        json.dump(items,f,indent=2)

    return jsonify({"status":"updated"})

@app.route("/toggle/<int:index>", methods=["PUT"])
def toggle_complete(index):
    with open("data.json","r") as f:
        items = json.load(f)

    if 0 <= index < len(items):
        items[index]["completed"] = not items[index].get("completed", False)

    with open("data.json","w") as f:
        json.dump(items,f,indent=2)

    return jsonify({"status":"updated"})

if __name__ == "__main__":
    app.run(debug=True)

