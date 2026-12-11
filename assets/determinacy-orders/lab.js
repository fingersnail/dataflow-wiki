"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let seed, done, ports, answer, stream;
function reset(){seed=null;done=new Set();ports=[null,null];answer=null;stream=[];}
function advance(action){
    if(action==="start"){reset();seed=input("seed");return;}
    if(seed===null)return word("先复制输入。","Fork the input first.");
    if(done.has(action))return word("本轮已执行。","Already executed in this run.");
    if(action==="S"){
        if(ports.includes(null))return word("缺少指定端口的值。","A designated port is empty.");
        answer=ports[0]-ports[1];ports=[null,null];
    }else{
        const left=action==="A", result=left?seed+1:2*seed;
        ports[left?0:1]=result;stream.push(result);
    }
    done.add(action);
}
function render(){
    modelView?.();
    value("pair",ports.map(v=>v??empty).join(", "));value("answer",answer??empty);value("log",stream.join(", ")||empty);
value("ready",seed===null?empty:["A","B","S"].filter(n=>!done.has(n)&&(n!=="S"||!ports.includes(null))).join(", ")||empty);}
function update(action) {
    const invalid = [...document.querySelectorAll("input")].find(el => !el.validity.valid || !Number.isSafeInteger(el.valueAsNumber));
    if (invalid && action !== "reset") { invalid.reportValidity(); return; }
    const result = action === "reset" ? reset() : advance(action);
    render();
    document.getElementById("status").textContent = result || "";
}
document.getElementById("controls").hidden = false;
document.querySelector("nav").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (button) update(button.dataset.action);
});
update("reset");

const modelScript = document.createElement("script");
modelScript.src = "../process-diagrams/model-view.js";
modelScript.onload = () => {
    modelView = window.mountModelView(({scene, node, cell, line, strip, label, rect, local}) => {
        scene(190,local("上下两路可以交换执行次序。减法器始终从左端口减右端口；底部记录器则按实际到达的先后追加。","The upper and lower actors can run in either order. The subtractor uses fixed operand ports; the recorder appends values in their actual arrival order."));
        node(9,72,64,"x",seed,seed===null?"empty":"value");
        ["A","B"].forEach((name,i)=>{
            const y=i?111:28;
            line([[74,93],[91,93],[91,y+20],[112,y+20]],seed===null?"empty":"value");
            node(114,y,86,i?"B · 2x":"A · x+1",ports[i],done.has(name)?"done":seed===null?"empty":"ready");
            line([[201,y+20],[232,y+20],[232,i?107:79],[269,i?107:79]],ports[i]!==null?"value":"empty");
            label(238,y+15,i?"R":"L");
        });
        node(271,72,117,"S · L − R",answer,answer!==null?"done":ports.every(v=>v!==null)?"ready":"wait");
        label(13,178,local("到达次序","Arrival order")+"   "+(stream.join(" → ")||"∅"));
    });
    modelView();
};
document.head.append(modelScript);
