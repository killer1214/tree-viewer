from flask import Flask,render_template
from parser.parser import parse_tree,to_dict
import json

app=Flask(__name__)

@app.route("/")
def home():

    with open("input/tree.txt", encoding="utf-8") as f:
        root=parse_tree(f.readlines())

    return render_template(
        "index.html",
        tree=json.dumps(to_dict(root))
    )

app.run(debug=True)