from flask import Blueprint

from flask import jsonify

from services.tree_service import TreeService


tree_bp = Blueprint(

    "tree",

    __name__

)

service = TreeService()


@tree_bp.route("/api/tree")

def tree():

    return jsonify(

        service.get_tree()

    )