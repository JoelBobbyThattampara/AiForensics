document.addEventListener("DOMContentLoaded", function () {
    loadFolder("/");
});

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

        data.forEach(file => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${file.is_dir ? "📁" : "📄"} ${file.name}</td>
                <td>${file.is_dir ? "-" : file.size}</td>
            `;

            if (file.is_dir) {
                row.style.cursor = "pointer";
                row.onclick = () => {
                    const newPath = path === "/" ? 
                        "/" + file.name : 
                        path + "/" + file.name;

                    loadFolder(newPath);
                };
            }

            table.appendChild(row);
        });

    })
    .catch(err => console.error(err));
}