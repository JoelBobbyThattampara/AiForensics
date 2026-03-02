document.addEventListener("DOMContentLoaded", function () {
    loadFolder("/");
});

/* ============================= */
/*         LOAD FOLDER           */
/* ============================= */

function loadFolder(path) {

    fetch(`/api/browse?path=${encodeURIComponent(path)}`)
    .then(res => res.json())
    .then(data => {

        if (data.error) {
            alert(data.error);
            return;
        }

        const table = document.getElementById("fileTable");
        const currentPath = document.getElementById("currentPath");

        currentPath.textContent = path;
        table.innerHTML = "";

        // Add back button if not root
        if (path !== "/") {
            const backRow = document.createElement("tr");
            backRow.innerHTML = `
                <td colspan="2">⬅ .. (Go Back)</td>
            `;
            backRow.style.cursor = "pointer";

            backRow.onclick = () => {
                const parentPath = path.substring(0, path.lastIndexOf("/")) || "/";
                loadFolder(parentPath);
            };

            table.appendChild(backRow);
        }

        data.forEach(file => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${file.is_dir ? "📁" : "📄"} ${file.name}</td>
                <td>${file.is_dir ? "-" : file.size}</td>
            `;

            row.style.cursor = "pointer";

            const newPath = path === "/" 
                ? "/" + file.name 
                : path + "/" + file.name;

            if (file.is_dir) {
                row.onclick = () => loadFolder(newPath);
            } else {
                row.onclick = () => loadFile(newPath);
            }

            table.appendChild(row);
        });

    })
    .catch(err => console.error(err));
}


/* ============================= */
/*          LOAD FILE            */
/* ============================= */

function loadFile(path) {

    fetch(`/api/file?path=${encodeURIComponent(path)}`)
    .then(res => res.json())
    .then(data => {

        if (data.error) {
            alert(data.error);
            return;
        }

        const hexViewer = document.getElementById("hexViewer");
        hexViewer.textContent = data.hex;
    })
    .catch(err => console.error(err));
}

/* ============================= */
/*        RELOAD FOLDER          */
/* ============================= */

function reloadCurrentFolder() {
    const currentPath = document.getElementById("currentPath").textContent;
    location.reload(); // safest method to restore original layout
}