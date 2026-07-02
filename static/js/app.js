async function loadTree(){

    const response = await fetch("/api/tree");

    const data = await response.json();

    document.getElementById("tree").innerHTML =

        "<pre>"+

        JSON.stringify(data,null,4)+

        "</pre>";

    document.getElementById("status").innerHTML=

        "Tree Loaded";

}

loadTree();

document.getElementById("search")

.addEventListener(

"input",

function(){

    console.log(

        this.value

    );

}

);