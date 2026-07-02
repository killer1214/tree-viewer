class TreeRenderer {
    // if (!node) {

    //     console.warn("null node");

    //     return null;
    // }

    constructor(options) {

        this.container = document.getElementById(options.containerId);

        this.propertyPanel = options.propertyPanel;

        this.data = null;

        this.nodeMap = new Map(); // id -> node

        this.selectedNode = null;

        this.searchKeyword = "";

        this.levelColors = [
            "#2d8cf0",
            "#19be6b",
            "#ff9900",
            "#ed4014",
            "#9a66e4",
            "#19c2c2"
        ];

        document.addEventListener("keydown", (e) => {

            if (e.key === "F2" && this.selectedNode) {

                this.startRename(this.selectedNode);
            }
        });

        this.initContextMenu();
    }

    /* =========================
       初始化入口
    ==========================*/

    async load(url) {

        const res = await fetch(url);

        this.data = await res.json();

        this.buildIndex(this.data);

        this.render();

    }

    /* =========================
       建立索引（用于快速查找）
    ==========================*/

    buildIndex(node) {

        this.nodeMap.set(node.id, node);

        if (node.children) {

            node.children.forEach(c => this.buildIndex(c));

        }

    }

    /* =========================
       渲染入口
    ==========================*/

render() {

    if (!this.data) {

        console.warn("No tree data");

        return;

    }

    this.container.innerHTML = "";

    const root = this.renderNode(this.data, 0);

    if (root) {

        this.container.appendChild(root);

    } else {

        this.container.innerHTML = "EMPTY TREE";

    }
}

    /* =========================
       创建节点 DOM（核心）
    ==========================*/

    createNodeElement(node, level) {

        const wrapper = document.createElement("div");

        wrapper.className = "tree-node";

        wrapper.style.paddingLeft = (level * 18) + "px";

        wrapper.dataset.id = node.id;

        /* ---------- 节点内容 ---------- */

        const row = document.createElement("div");

        row.className = "node-row";

        /* =========================
        单击选中
        ========================= */

        row.onclick = (e) => {

            e.stopPropagation();

            this.selectNode(node);

            this.updateProperty(node);
        };

        /* =========================
        双击重命名（✔ 正确位置）
        ========================= */

        let clickTimer = null;

        row.onclick = (e) => {

            e.stopPropagation();

            if (clickTimer) {

                clearTimeout(clickTimer);

                clickTimer = null;

                this.startRename(node);

                return;
            }

            clickTimer = setTimeout(() => {

                this.selectNode(node);

                this.updateProperty(node);

                clickTimer = null;

            }, 200);
        };
        row.oncontextmenu = (e) => {

            e.preventDefault();

            e.stopPropagation();

            this.selectNode(node);

            this.updateProperty(node);

            this.showMenu(node, e.clientX, e.clientY);
        };

        // row.style.cursor = "pointer";

        /* 图标 */

        const icon = document.createElement("span");

        icon.className = "node-icon";

        icon.innerText = node.type === "folder"
            ? (node.expanded ? "📂" : "📁")
            : "📄";

        /* 名称 */

        const label = document.createElement("span");

        label.className = "node-label";

        label.innerText = node.name;

        label.style.color = this.levelColors[level % this.levelColors.length];

        row.appendChild(icon);

        row.appendChild(label);

        wrapper.appendChild(row);

        /* =========================
           选中事件
        ==========================*/

        row.onclick = (e) => {

            e.stopPropagation();

            this.selectNode(node);

            this.updateProperty(node);

        };

        /* =========================
           展开 / 收缩
        ==========================*/

        if (node.type === "folder") {

            row.onclick = (e) => {

                e.stopPropagation();

                node.expanded = !node.expanded;

                this.render();

            };

        }

        /* =========================
           子节点
        ==========================*/

        if (node.type === "folder" && node.children && node.expanded) {

            const childrenContainer = document.createElement("div");

            childrenContainer.className = "children";

            node.children.forEach(child => {

                const childEl = this.createNodeElement(child, level + 1);

                childrenContainer.appendChild(childEl);

            });

            wrapper.appendChild(childrenContainer);

        }

        /* =========================
           为拖拽 / 右键菜单预留
        ==========================*/

        wrapper.draggable = true;

        wrapper.addEventListener("dragstart", (e) => {

            this.onDragStart(node, e);

        });

        wrapper.addEventListener("dragover", (e) => {

            e.preventDefault();

        });

        wrapper.addEventListener("drop", (e) => {

            this.onDrop(node, e);

        });

        wrapper.addEventListener("contextmenu", (e) => {

            e.preventDefault();

            this.onContextMenu(node, e);

        });

        return wrapper;
    }

    /* =========================
       选择节点
    ==========================*/

    selectNode(node) {

        this.selectedNode = node;

        this.updateProperty(node);

        // 🚀 自动提升到 folder（可选优化）
        if (node.type === "file") {

            const parent = this.findParent(this.data, node.id);

            if (parent) {

                this.selectedNode = parent;
            }
        }
    }

    /* =========================
       属性面板
    ==========================*/

    updateProperty(node) {

        if (!this.propertyPanel) return;

        this.propertyPanel.innerHTML = `
            <div>ID: ${node.id}</div>
            <div>Name: ${node.name}</div>
            <div>Type: ${node.type}</div>
        `;

    }

    /* =========================
       搜索（基础版本）
    ==========================*/

    search(keyword) {

        this.searchKeyword = keyword.toLowerCase();

        this.render();

    }

    /* =========================
       拖拽（占位）
    ==========================*/

    onDragStart(node, e) {

        e.dataTransfer.setData("nodeId", node.id);

    }

    onDrop(targetNode, e) {

        const sourceId = e.dataTransfer.getData("nodeId");

        console.log("move:", sourceId, "->", targetNode.id);

    }

    /* =========================
       右键菜单（占位）
    ==========================*/

    onContextMenu(node, e) {

        e.preventDefault();

        this.createContextMenu(node, e.clientX, e.clientY);

        this.selectNode(node);

        this.updateProperty(node);
    }

    /* =========================
       🔍 搜索增强版（核心）
    ==========================*/

    search(keyword) {

        this.searchKeyword = (keyword || "").toLowerCase();

        this.render();

    }

    /* =========================
       判断节点是否匹配搜索
    ==========================*/

    match(node) {

        if (!this.searchKeyword) return true;

        return node.name.toLowerCase().includes(this.searchKeyword);

    }

    /* =========================
       是否需要显示节点（递归）
    ==========================*/

    shouldShow(node) {

        if (this.match(node)) return true;

        if (node.children) {

            return node.children.some(child => this.shouldShow(child));

        }

        return false;

    }

    /* =========================
       优化 render（支持过滤）
    ==========================*/

    render() {

        this.container.innerHTML = "";

        const root = this.renderNode(this.data, 0);

        if (root) this.container.appendChild(root);

    }

    /* =========================
       重构 renderNode（带过滤）
    ==========================*/

    renderNode(node, level) {

        if (!this.shouldShow(node)) return null;

        const wrapper = document.createElement("div");

        wrapper.className = "tree-node";

        wrapper.dataset.id = node.id;

        wrapper.style.paddingLeft = (level * 18) + "px";

        /* ---------- 行 ---------- */

        const row = document.createElement("div");

        row.className = "node-row";

        /* ===== icon ===== */

        const icon = document.createElement("span");

        icon.className = "node-icon";

        if (node.type === "folder") {

            icon.innerText = node.expanded ? "📂" : "📁";

        } else {

            icon.innerText = "📄";

        }

        /* ===== label ===== */

        const label = document.createElement("span");

        label.className = "node-label";

        label.innerText = node.name;

        label.style.color =
            this.levelColors[level % this.levelColors.length];

        /* ===== selected ===== */

        if (this.selectedNode &&
            this.selectedNode.id === node.id) {

            row.classList.add("selected");

        }

        row.appendChild(icon);

        row.appendChild(label);

        wrapper.appendChild(row);

        /* =========================
           点击选中
        ==========================*/

        row.onclick = (e) => {

            e.stopPropagation();

            this.selectNode(node);

            this.updateProperty(node);

        };

        /* =========================
           folder expand / collapse
        ==========================*/

        if (node.type === "folder") {

            icon.onclick = (e) => {

                e.stopPropagation();

                node.expanded = !node.expanded;

                this.render();

            };

        }

        /* =========================
           children
        ==========================*/

        if (
            node.type === "folder" &&
            node.children &&
            node.expanded
        ) {

            const childrenContainer = document.createElement("div");

            childrenContainer.className = "children";

            for (let child of node.children) {

                const childNode = this.renderNode(child, level + 1);

                if (childNode) {

                    childrenContainer.appendChild(childNode);

                }

            }

            wrapper.appendChild(childrenContainer);

        }

        return wrapper;
    }

    /* =========================
       🔍 根据 ID 查找节点
    ==========================*/

    findNode(node, id) {

        if (node.id === id) return node;

        if (!node.children) return null;

        for (let child of node.children) {

            const found = this.findNode(child, id);

            if (found) return found;

        }

        return null;
    }

    /* =========================
       🔍 查找父节点
    ==========================*/

    findParent(node, id, parent = null) {

        if (node.id === id) return parent;

        if (!node.children) return null;

        for (let child of node.children) {

            const found = this.findParent(child, id, node);

            if (found) return found;

        }

        return null;
    }

    /* =========================
       ➕ 新建节点
    ==========================*/

    addNode(parentId, name, type = "file") {
        console.log("addNode:", parentId, name, type);

        const parent = this.findNode(this.data, parentId);

        if (!parent) return;

        // 🚨 防止 file 作为父节点
        if (parent.type !== "folder") return;

        if (!parent.children) parent.children = [];

        const newNode = {
            id: Date.now(),
            name,
            type,
            expanded: true,
            children: type === "folder" ? [] : undefined
        };

        parent.children.push(newNode);

        parent.expanded = true;

        this.render();
    }

    /* =========================
       ❌ 删除节点
    ==========================*/

    removeNode(id) {

        const parent = this.findParent(this.data, id);

        if (!parent || !parent.children) return;

        const node = this.findNode(this.data, id);

        if (!node) return;

        if (!confirm(`Delete "${node.name}" ?`)) return;

        parent.children =
            parent.children.filter(c => c.id !== id);

        this.render();
    }

    /* =========================
       ✏️ 重命名
    ==========================*/

    renameNode(id, newName) {

        const node = this.findNode(this.data, id);

        if (!node) return;

        node.name = newName;

        this.render();
    }

    /* =========================
       🔄 移动节点（拖拽核心）
    ==========================*/

    moveNode(sourceId, targetId) {

        if (sourceId === targetId) return;

        const sourceParent =
            this.findParent(this.data, sourceId);

        const sourceNode =
            this.findNode(this.data, sourceId);

        const targetNode =
            this.findNode(this.data, targetId);

        if (!sourceNode || !targetNode) return;

        // 不能拖入 file
        if (targetNode.type === "file") return;

        // 从原位置删除
        if (sourceParent) {

            sourceParent.children =
                sourceParent.children.filter(
                    c => c.id !== sourceId
                );

        }

        // 插入目标
        if (!targetNode.children)
            targetNode.children = [];

        targetNode.children.push(sourceNode);

        targetNode.expanded = true;

        this.render();
    }

    /* =========================
       🖱️ Drop 事件接管
    ==========================*/

    onDrop(targetNode, e) {

        const sourceId =
            Number(e.dataTransfer.getData("nodeId"));

        this.moveNode(sourceId, targetNode.id);
    }

    /* =========================
       🧠 F2 重命名（快捷入口）
    ==========================*/

    enableRename(node, element) {

        const input = document.createElement("input");

        input.value = node.name;

        input.className = "rename-input";

        element.innerHTML = "";

        element.appendChild(input);

        input.focus();

        input.onblur = () => {

            this.renameNode(node.id, input.value);

        };

        input.onkeydown = (e) => {

            if (e.key === "Enter") {

                input.blur();

            }
        };
    }

    /* =========================
       🔌 外部 API（给 app.js 用）
    ==========================*/

    api = {

        addFile: (parentId, name) =>
            this.addNode(parentId, name, "file"),

        addFolder: (parentId, name) =>
            this.addNode(parentId, name, "folder"),

        delete: (id) =>
            this.removeNode(id),

        rename: (id, name) =>
            this.renameNode(id, name),

        move: (sourceId, targetId) =>
            this.moveNode(sourceId, targetId),

        refresh: () =>
            this.render()
    };

    createContextMenu(node, x, y) {

        this.removeContextMenu();

        const menu = document.createElement("div");

        menu.id = "tree-context-menu";

        menu.style.position = "fixed";

        menu.style.left = x + "px";

        menu.style.top = y + "px";

        menu.style.background = "#fff";

        menu.style.border = "1px solid #ddd";

        menu.style.boxShadow = "0 2px 10px rgba(0,0,0,0.2)";

        menu.style.zIndex = 9999;

        menu.style.fontSize = "13px";

        menu.innerHTML = `
            <div class="ctx-item" data-action="rename">✏️ 重命名</div>
            <div class="ctx-item" data-action="delete">❌ 删除</div>
            <div class="ctx-item" data-action="newFile">📄 新建文件</div>
            <div class="ctx-item" data-action="newFolder">📁 新建文件夹</div>
        `;

        menu.onclick = (e) => {

            const action = e.target.dataset.action;

            if (!action) return;

            this.handleContextAction(action, node);

            this.removeContextMenu();

        };

        document.body.appendChild(menu);

        this.currentContextNode = node;
    }

    removeContextMenu() {

        const old = document.getElementById("tree-context-menu");

        if (old) old.remove();
    }

    handleContextAction(action, node) {

        switch (action) {

            case "rename":
                this.startRename(node);
                break;

            case "delete":
                this.removeNode(node.id);
                break;

            case "newFile":
                this.addNode(node.id, "new_file.txt", "file");
                break;

            case "newFolder":
                this.addNode(node.id, "new_folder", "folder");
                break;
        }
    }

    startRename(node) {

        const el = document.querySelector(
            `[data-id='${node.id}'] .node-label`
        );

        if (!el) return;

        const input = document.createElement("input");

        input.value = node.name;

        input.style.width = "120px";

        el.replaceWith(input);

        input.focus();

        input.onblur = () => {

            this.renameNode(node.id, input.value);

        };

        input.onkeydown = (e) => {

            if (e.key === "Enter") input.blur();
        };
    }

    initContextMenu() {

        this.menu = document.createElement("div");

        this.menu.id = "vs-tree-menu";

        this.menu.style.position = "fixed";

        this.menu.style.zIndex = 99999;

        this.menu.style.background = "#2b2b2b";

        this.menu.style.color = "#fff";

        this.menu.style.borderRadius = "6px";

        this.menu.style.padding = "4px 0";

        this.menu.style.minWidth = "160px";

        this.menu.style.boxShadow = "0 5px 20px rgba(0,0,0,0.3)";

        this.menu.style.display = "none";

        document.body.appendChild(this.menu);

        document.addEventListener("click", () => {

            this.hideMenu();

        });
    }

    showMenu(node, x, y) {

        this.currentNode = node;

        const isFolder = node.type === "folder";

        this.menu.innerHTML = `
            <div class="ctx-item" data-action="rename">✏️ Rename</div>
            ${isFolder ? `<div class="ctx-item" data-action="newFile">📄 New File</div>` : ""}
            ${isFolder ? `<div class="ctx-item" data-action="newFolder">📁 New Folder</div>` : ""}
            <div class="ctx-item" data-action="delete">❌ Delete</div>
        `;

        this.menu.style.left = x + "px";

        this.menu.style.top = y + "px";

        this.menu.style.display = "block";

        this.menu.onclick = (e) => {

            const action = e.target.dataset.action;

            if (!action) return;

            this.handleMenuAction(action, node);

            this.hideMenu();

        };
    }

    hideMenu() {

        if (this.menu) {

            this.menu.style.display = "none";

        }
    }

    handleMenuAction(action, node) {

        switch (action) {

            case "rename":

                this.startRename(node);

                break;

            case "delete":

                this.removeNode(node.id);

                break;

            case "newFile":

                this.addNode(node.id, "new_file.txt", "file");

                break;

            case "newFolder":

                this.addNode(node.id, "new_folder", "folder");

                break;
        }
    }

}