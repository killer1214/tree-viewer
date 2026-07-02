import json

from pathlib import Path

from models.tree_node import TreeNode


DATA_FILE = Path("data/tree.json")


class TreeService:

    def __init__(self):

        self.root = None

        self.load()

    def load(self):

        with open(DATA_FILE, encoding="utf8") as f:

            data = json.load(f)

        self.root = TreeNode.from_dict(data)

    def save(self):

        with open(DATA_FILE, "w", encoding="utf8") as f:

            json.dump(

                self.root.to_dict(),

                f,

                indent=4,

                ensure_ascii=False

            )

    def get_tree(self):

        return self.root.to_dict()

    def find(self, node, node_id):

        if node.id == node_id:

            return node

        for child in node.children:

            r = self.find(child, node_id)

            if r:

                return r

        return None