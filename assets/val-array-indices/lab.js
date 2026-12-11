"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let slots,hold,next,seq;
function reset(){slots=Array(5).fill(null);hold=new Map();next=1;seq=[];}
function advance(){const j=input("j");if(slots[j-1]!==null)return word("该下标已求值。","Index already evaluated.");
slots[j-1]=j*j;hold.set(j,j*j);
while(hold.has(next)){seq.push(hold.get(next));hold.delete(next++);}}
function render(){
    modelView?.();
    value("r",slots.map(x=>x??empty).join(", "));value("hold",[...hold].map(([j,v])=>"("+j+","+v+")").join(", ")||empty);value("next",next<=5?next:empty);value("seq",seq.join(", ")||empty);}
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
        scene(210,local("上排按下标填写，可以任意次序完成。中排保留已算出但还不能输出的值。最小缺口补上后，连续的结果一起向下游输出。","Fill the indexed row in any order. The middle row keeps completed values whose turn has not arrived. Closing the first gap releases the whole contiguous run downstream."));
        label(10,52,"j²");label(10,110,local("暂存","Hold"));label(10,171,local("输出","Out"));
        slots.forEach((v,i)=>{
            const x=62+i*67;
            label(x+21,21,"j="+(i+1),"middle");
            cell(x,34,45,v,v===null?"empty":"value");
            line([[x+22,61],[x+22,86]],hold.has(i+1)?"wait":v===null?"empty":"done");
            cell(x,92,45,hold.get(i+1),hold.has(i+1)?"wait":"empty");
            line([[x+22,119],[x+22,145]],i<seq.length?"done":"empty");
            cell(x,152,45,seq[i],i<seq.length?"done":"empty");
            if(i+1===next) label(x+22,197,"↑","middle");
        });
    });
    modelView();
};
document.head.append(modelScript);
