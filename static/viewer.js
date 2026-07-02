const colors=[
"#0078D7",
"#00A6A6",
"#2ECC71",
"#F1C40F",
"#E67E22",
"#E74C3C"
]

function render(node,parent,level=0){

    let li=document.createElement("li")

    let span=document.createElement("span")

    span.innerHTML=node.children.length?"📁 ":"📄 "

    span.innerHTML+=node.name

    span.style.color=colors[Math.min(level,5)]

    li.appendChild(span)

    if(node.children.length){

        let ul=document.createElement("ul")

        node.children.forEach(x=>render(x,ul,level+1))

        li.appendChild(ul)

        span.onclick=()=>{

            ul.hidden=!ul.hidden

        }

    }

    parent.appendChild(li)

}

let root=document.createElement("ul")

render(tree,root)

document.getElementById("tree").appendChild(root)