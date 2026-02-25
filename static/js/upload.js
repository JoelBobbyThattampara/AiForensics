document.addEventListener("DOMContentLoaded", function () {

    const fileInput = document.getElementById("fileInput");
    const fileCard = document.getElementById("fileCard");
    const beginBtn = document.getElementById("beginBtn");

    // File Upload
    fileInput.addEventListener("change", function () {

        const file = this.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        fetch("/upload-file", {
            method: "POST",
            body: formData
        })
        .then(response => response.json())
        .then(data => {

            if (data.error) {
                alert(data.error);
                return;
            }

            fileCard.style.display = "block";

            document.getElementById("fileName").textContent = data.filename;
            document.getElementById("fileSize").textContent =
                "Size: " + (data.size / 1024 / 1024).toFixed(2) + " MB";

            document.getElementById("md5").value = data.md5;
            document.getElementById("sha1").value = data.sha1;
            document.getElementById("sha256").value = data.sha256;

            document.getElementById("actionsSection").style.display = "block";

        })
        .catch(error => {
            console.error("Upload error:", error);
        });

    });

    // Begin Analysis
    if (beginBtn) {
        beginBtn.addEventListener("click", function () {
            window.location.href = "/analysis";
        });
    }

});