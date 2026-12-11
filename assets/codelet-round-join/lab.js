"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let calls,out;
function reset(){calls=[{},{}];out=[];}
function enabled(c){return c.A!==undefined&&c.B!==undefined&&!c.done;}
function advance(a){const id=input("tp"),c=calls[id-1];
if(a==="J"){if(!enabled(c))return word("此实例的 J 尚不可选。","This join is not eligible.");c.done=true;out.push(id+"="+(c.A+c.B));}
else if(c[a]===undefined)c[a]=a==="A"?id*2:id+2;}
function render(){
    modelView?.();
    calls.forEach((c,i)=>value(i?"two":"one","A="+(c.A??empty)+" B="+(c.B??empty)+" J="+(c.done?"✓":enabled(c)?word("已使能","enabled"):word("等待","waiting"))));value("queue",calls.flatMap((c,i)=>enabled(c)?[i+1]:[]).join(", ")||empty);value("out",out.join(", ")||empty);}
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
        scene(217,local("每排属于一个独立的 TP 实例。两个生产者都交付时，本排的 J 才能进入就绪队列。不同排之间没有依赖边。","Each row is a separate TP instance. Both producers must deliver to queue that row’s J. No dependence crosses between rows."));
        calls.forEach((c,i)=>{
            const y=13+i*103;
            label(12,y+18,"TP "+(i+1));
            [["A",0],["B",40]].forEach(([port,off])=>{
                const v=c[port],tone=v===undefined?"empty":"value";
                cell(68,y+off,67,port+" · "+(v??"∅"),tone,28);
                line([[136,y+off+14],[161,y+off+14],[161,y+35],[188,y+35]],tone);
            });
            const ready=enabled(c);
            node(189,y+14,99,"J",c.done?local("已完成","done"):ready?local("可运行","ready"):local("等待","waiting"),c.done?"done":ready?"ready":"wait");
            line([[289,y+35],[325,y+35]],c.done?"done":"empty");
            cell(326,y+21,65,c.done?c.A+c.B:"∅",c.done?"done":"empty",28);
        });
    });
    modelView();
};
document.head.append(modelScript);
