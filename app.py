from flask import Flask

from flask import render_template

from api.tree_api import tree_bp


app = Flask(

    __name__,

    static_folder="static",

    template_folder="templates"

)

app.register_blueprint(tree_bp)


@app.route("/")

def index():

    return render_template("index.html")


if __name__ == "__main__":

    app.run(

        host="0.0.0.0",

        port=5000,

        debug=True

    )