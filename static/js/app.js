async function loadTree(){

    let r = await fetch("/api/tree");

    let tree = await r.json();

    document.getElementById("tree").innerHTML =

        "<pre>"+JSON.stringify(tree,null,4)+"</pre>";

}

loadTree();