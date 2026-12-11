"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let frames,nextId,peak,output,lastReturn;
function spawn(n,parent,side){const id=nextId++;frames.set(id,{id,n,parent,side,split:false,slots:[null,null]});peak=Math.max(peak,frames.size);}
function reset(){frames=new Map();nextId=1;peak=0;output=null;lastReturn=null;spawn(input("n"),0,0);}
function runnable(f){return !f.split||f.slots.every(x=>x!==null);}
function advance(a){
    const choices=[...frames.values()].filter(runnable);
    const f=a==="step"?frames.get(input("id")):a==="oldest"?choices[0]:choices.at(-1);
    if(!f||!runnable(f))return word("该调用尚不能执行或已经返回。","Call is waiting or has already returned.");
    if(f.n>1&&!f.split){f.split=true;spawn(f.n-1,f.id,0);spawn(f.n-2,f.id,1);return;}
    const answer=f.n<=1?f.n:f.slots[0]+f.slots[1];lastReturn = "#"+f.id+" · "+answer+" → "+(f.parent?"#"+f.parent+[".L",".R"][f.side]:"OUT");
    frames.delete(f.id);
    if(f.parent)frames.get(f.parent).slots[f.side]=answer;else output=answer;
}
function render(){
    modelView?.();
    const live=[...frames.values()];value("frames",live.map(f=>"#"+f.id+" F("+f.n+") → "+(f.parent?"#"+f.parent+[".L",".R"][f.side]:"OUT")+" ("+f.slots.map(x=>x??empty).join(",")+")").join(" · ")||empty);value("ready",live.filter(runnable).map(f=>f.id).join(", ")||empty);value("cost",(nextId-1)+" / "+peak);value("out",output??empty);}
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
        const active=[...frames.values()];
        scene(98+Math.max(1,active.length)*34,local("每个活跃调用都有唯一的帧号。沿一行从左向右读，可以看到 F(n) 的两个结果槽，以及它返回到父帧的哪个槽。绿色帧可运行。","Each live call has a unique frame. Read a row from left to right to see its two result slots and its return address in the parent. Green frames are runnable."));
        label(12,21,local("调用帧","Frame"));label(148,21,"L");label(202,21,"R");label(295,21,local("返回地址","Return to"));
        active.forEach((f,i)=>{
            const y=30+i*34;
            cell(10,y,106,"#"+f.id+" · F("+f.n+")",runnable(f)?"ready":"wait");
            f.slots.forEach((v,j)=>cell(133+j*54,y,46,v,v===null?"empty":"value"));
            line([[239,y+12],[278,y+12]],runnable(f)?"ready":"empty");
            cell(282,y,111,f.parent?"#"+f.parent+[".L",".R"][f.side]:"OUT",f.parent?"value":"done");
        });
        label(12,58+Math.max(active.length,1)*34,"OUT = "+(output??"∅"));
        label(12,86+Math.max(active.length,1)*34,local("最近返回","Last return")+"   "+(lastReturn??"∅"));
    });
    modelView();
};
document.head.append(modelScript);
