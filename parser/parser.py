import json

class Node:
    def __init__(self, name, level):
        self.name = name
        self.level = level
        self.children = []

def parse_tree(lines):

    root = None
    stack = []

    for line in lines:

        if line.strip()=="":
            continue

        prefix = line.count("│   ") + line.count("    ")

        name = line.replace("│","") \
                   .replace("├──","") \
                   .replace("└──","") \
                   .strip()

        node = Node(name,prefix)

        if root is None:
            root=node
            stack=[node]
            continue

        while len(stack)>prefix+1:
            stack.pop()

        stack[-1].children.append(node)
        stack.append(node)

    return root

def to_dict(node):
    return {
        "name":node.name,
        "children":[to_dict(x) for x in node.children]
    }

if __name__=="__main__":

    with open("../input/tree.txt") as f:
        root=parse_tree(f.readlines())

    print(json.dumps(to_dict(root),indent=4))