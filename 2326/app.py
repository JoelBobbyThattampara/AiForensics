from flask import Flask, render_template, request, jsonify
import os
import hashlib
import pytsk3

current_image_path = None
current_image = None
current_fs = None

app = Flask(__name__)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER


# Landing Page
@app.route("/")
def home():
    return render_template("index.html")
    


# Upload Page
@app.route("/upload")
def upload_page():
    return render_template("upload.html")


# File Upload + Hash Calculation
@app.route("/upload-file", methods=["POST"])
def upload_file():
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    file_path = os.path.join(app.config["UPLOAD_FOLDER"], file.filename)
    file.save(file_path)
    global current_image_path
    current_image_path = file_path

    # Calculate Hashes
    md5_hash = hashlib.md5()
    sha1_hash = hashlib.sha1()
    sha256_hash = hashlib.sha256()

    with open(file_path, "rb") as f:
        while chunk := f.read(4096):
            md5_hash.update(chunk)
            sha1_hash.update(chunk)
            sha256_hash.update(chunk)

    return jsonify({
        "filename": file.filename,
        "size": os.path.getsize(file_path),
        "md5": md5_hash.hexdigest(),
        "sha1": sha1_hash.hexdigest(),
        "sha256": sha256_hash.hexdigest()
    })
@app.route("/analysis")
def analysis():
    return render_template("analysis.html")    
def initialize_filesystem():
    global current_image, current_fs, current_image_path

    if not current_image_path:
        return False

    current_image = pytsk3.Img_Info(current_image_path)

    # Try partitioned image first
    try:
        volume = pytsk3.Volume_Info(current_image)

        for partition in volume:
            if partition.len > 0:
                offset = partition.start * 512
                current_fs = pytsk3.FS_Info(current_image, offset)
                return True

    except Exception:
        pass

    # If no partition table → assume raw filesystem
    try:
        current_fs = pytsk3.FS_Info(current_image)
        return True
    except Exception:
        return False

    

@app.route("/api/browse")
def browse():

    global current_fs

    path = request.args.get("path", "/")

    if not current_fs:
        if not initialize_filesystem():
            return jsonify({"error": "Failed to initialize filesystem"}), 400

    try:
        directory = current_fs.open_dir(path=path)

        files = []

        for entry in directory:
            if entry.info.name.name in [b'.', b'..']:
                continue

            name = entry.info.name.name.decode(errors="ignore")
            meta = entry.info.meta

            is_dir = meta.type == pytsk3.TSK_FS_META_TYPE_DIR if meta else False
            size = meta.size if meta else 0

            files.append({
                "name": name,
                "size": size,
                "is_dir": is_dir
            })

        return jsonify(files)

    except Exception as e:
        return jsonify({"error": str(e)}), 500
@app.route("/api/file")
def get_file_hex():

    global current_fs

    path = request.args.get("path")

    if not current_fs:
        if not initialize_filesystem():
            return jsonify({"error": "Filesystem not initialized"}), 400

    try:
        file_obj = current_fs.open(path)

        size = file_obj.info.meta.size
        read_size = min(size, 4096)  # limit to first 4KB (safe for browser)

        data = file_obj.read_random(0, read_size)

        hex_output = ""
        ascii_output = ""

        for i in range(0, len(data), 16):
            chunk = data[i:i+16]
            hex_bytes = " ".join(f"{b:02X}" for b in chunk)
            ascii_bytes = "".join(chr(b) if 32 <= b <= 126 else "." for b in chunk)

            hex_output += f"{i:08X}  {hex_bytes:<48}  {ascii_bytes}\n"

        return jsonify({"hex": hex_output})

    except Exception as e:
        return jsonify({"error": str(e)}), 500    
    




    
 
    
if __name__ == "__main__":
    app.run(debug=True)
