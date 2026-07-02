let treeApp;

async function initTree() {

    treeApp = new TreeRenderer({
        containerId: "tree",
        propertyPanel: document.getElementById("property")
    });

    await treeApp.load("/api/tree");

    document.getElementById("status").innerText = "Loaded";

    bindToolbar();
}

initTree();

/* =========================
   工具栏绑定（关键修复）
=========================*/

function bindToolbar() {

    document.getElementById("newFile").onclick = () => {

        const node = treeApp.selectedNode;

        if (!node) return alert("请选择目录");

        if (node.type !== "folder") {

            alert("只能在文件夹下创建");

            return;
        }

        treeApp.api.addFile(node.id, "new_file.txt");
    };

    document.getElementById("newFolder").onclick = () => {

        const node = treeApp.selectedNode;

        if (!node) return alert("请选择目录");

        if (node.type !== "folder") {

            alert("只能在文件夹下创建");

            return;
        }

        treeApp.api.addFolder(node.id, "new_folder");
    };

    document.getElementById("save").onclick = () => {

        console.log("save clicked (not implemented yet)");

    };

    document.getElementById("refresh").onclick = () => {

        treeApp.api.refresh();

    };
}