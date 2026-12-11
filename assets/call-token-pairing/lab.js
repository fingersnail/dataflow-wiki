"use strict";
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
