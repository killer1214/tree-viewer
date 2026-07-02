let treeApp;

async function initTree() {

    try {

        treeApp = new TreeRenderer({
            containerId: "tree",
            propertyPanel: document.getElementById("property")
        });

        console.log("TreeRenderer created");

        await treeApp.load("/api/tree");

        console.log("Tree loaded:", treeApp.data);

        document.getElementById("status").innerText = "Loaded";

    } catch (err) {

        console.error("Tree init failed:", err);

    }
}

initTree();