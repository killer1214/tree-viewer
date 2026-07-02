from dataclasses import dataclass, field
from typing import List


@dataclass
class TreeNode:

    id: int

    name: str

    type: str

    expanded: bool = True

    children: List["TreeNode"] = field(default_factory=list)

    def to_dict(self):

        return {

            "id": self.id,

            "name": self.name,

            "type": self.type,

            "expanded": self.expanded,

            "children": [c.to_dict() for c in self.children]

        }

    @staticmethod
    def from_dict(data):

        node = TreeNode(

            id=data["id"],

            name=data["name"],

            type=data["type"],

            expanded=data.get("expanded", True)

        )

        node.children = [

            TreeNode.from_dict(c)

            for c in data.get("children", [])

        ]

        return node