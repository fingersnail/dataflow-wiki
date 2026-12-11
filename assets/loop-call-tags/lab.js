"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let frames,nextId,peak,output;
function spawn(n,parent,side){const id=nextId++;frames.set(id,{id,n,parent,side,split:false,slots:[null,null]});peak=Math.max(peak,frames.size);}
function reset(){frames=new Map();nextId=1;peak=0;output=null;spawn(input("n"),0,0);}
function runnable(f){return !f.split||f.slots.every(x=>x!==null);}
function advance(a){
    const choices=[...frames.values()].filter(runnable);
    const f=a==="step"?frames.get(input("id")):a==="oldest"?choices[0]:choices.at(-1);
    if(!f||!runnable(f))return word("该调用尚不能执行或已经返回。","Call is waiting or has already returned.");
    if(f.n>1&&!f.split){f.split=true;spawn(f.n-1,f.id,0);spawn(f.n-2,f.id,1);return;}
    const answer=f.n<=1?f.n:f.slots[0]+f.slots[1];frames.delete(f.id);
    if(f.parent)frames.get(f.parent).slots[f.side]=answer;else output=answer;
}
function render(){const live=[...frames.values()];value("frames",live.map(f=>"#"+f.id+" F("+f.n+") → "+(f.parent?"#"+f.parent+[".L",".R"][f.side]:"OUT")+" ("+f.slots.map(x=>x??empty).join(",")+")").join(" · ")||empty);value("ready",live.filter(runnable).map(f=>f.id).join(", ")||empty);value("cost",(nextId-1)+" / "+peak);value("out",output??empty);}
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
