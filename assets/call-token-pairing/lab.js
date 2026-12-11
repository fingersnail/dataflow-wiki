"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let pending, tagged, portQueues, naive;
function reset(){pending=new Map(); tagged=[];portQueues={left:[],right:[]};naive=[];}
function advance(side){
    const id=input("call"), v=input("operand");
    const entry=pending.get(id)||{};
    if (side in entry) return word("该调用的这个端口已有值。","This port already holds a value for the call.");
    entry[side]=v;
    pending.set(id,entry);
    portQueues[side].push(v);
    if ("left" in entry && "right" in entry){
        tagged.push(id+" → "+(entry.left-entry.right));
        pending.delete(id);
    }
    if (portQueues.left.length && portQueues.right.length) naive.push(portQueues.left.shift()-portQueues.right.shift());
}
function render(){
    modelView?.();
    
    value("wait",[...pending].map(([id,p])=>id+" (L="+(p.left??empty)+", R="+(p.right??empty)+")").join(" / ")||empty);
    value("results",tagged.join(", ")||empty);value("naive",naive.join(", ")||empty);
}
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
        const rows=[...pending.entries()].sort((a,b)=>a[0]-b[0]);
        scene(175+Math.max(1,rows.length)*32,local("上半区用调用号配对。不同调用的两侧即使各有一个操作数也会留在各自的行。下半区按到达次序相减，可以与正确结果比较。","The upper matcher keys operands by call. Opposite ports with different calls remain in separate rows. The lower subtractor pairs by arrival order for comparison."));
        label(12,23,local("调用","Call")); label(109,23,"L");label(223,23,"R");label(310,23,"L − R");
        (rows.length?rows:[[null,{}]]).forEach(([id,p],i)=>{
            const y=34+i*32;
            label(15,y+17,id===null?"∅":"#"+id);
            cell(77,y,71,p.left,p.left==null?"empty":"value");
            cell(193,y,71,p.right,p.right==null?"empty":"value");
            line([[150,y+12],[163,y+12]],"empty");
            label(171,y+17,"−","middle");
            line([[265,y+12],[299,y+12]],"empty");cell(302,y,64,"∅","empty");
        });
        let y=48+Math.max(1,rows.length)*32;
        label(12,y+10,local("已配对","Matched"));label(107,y+10,tagged.slice(-3).join(" · ")||"∅");
        label(12,y+46,local("不看调用号","Without tags"));
        label(14,y+72,"FIFO L");strip(77,y+55,134,portQueues.left,{limit:3});
        label(215,y+72,"FIFO R");strip(275,y+55,120,portQueues.right,{limit:3});
        label(14,y+105,local("按到达次序的结果","Arrival-order results")+"   "+(naive.slice(-6).join(", ")||"∅"));
    });
    modelView();
};
document.head.append(modelScript);
