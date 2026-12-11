"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let call,index,slots,output;
function reset(){call=null;index=null;slots=[null,null];output=[];}
function advance(a){
    if(a==="start"){if(call)return word("上次调用尚未交付。","Previous call still pending.");call={port:input("p")?0:1,x:input("x")};return;}
    if(!call)return word("先开始一次调用。","Start a call first.");
    if(a==="ctrl"){index=call.port;return;}
    if(a==="data"){slots[call.port]=call.x+(call.port===0?1:-1);return;}
    if(index===null||slots[index]===null)return word("选中的数据和索引必须同时可用。","Both index and selected data must be available.");
    output.push(slots[index]);index=null;slots=[null,null];call=null;
}
function render(){
    modelView?.();
    const yn=b=>b?word("是","yes"):word("否","no");value("route",call?.port??empty);value("idx",index??empty);value("slots",slots.map(x=>x??empty).join(" / "));value("valid",yn(index!==null&&slots[index]!==null));value("all",yn(slots.every(x=>x!==null)));value("out","["+output.join(", ")+"]");}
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
        const chosen=call?.port, armed=index!==null&&slots[index]!==null;
        scene(192,local("分支决定一个前驱。控制索引与该前驱的数据分别到达；两个都有效时，选择器才能交付结果。","The branch selects a predecessor. Its data and the control index arrive independently. The selector can deliver when both are valid."));
        node(10,75,62,"x",call?.x,call?"value":"empty");
        [0,1].forEach(i=>{
            const y=i?123:27, tone=slots[i]!==null?"ready":chosen===i?"wait":"empty";
            line([[72,96],[92,96],[92,y+21],[110,y+21]],chosen===i?"value":"empty");
            line([[208,y+21],[233,y+21],[233,97],[255,97]],tone);
            node(111,y,97,(i?"1 · x−1":"0 · x+1"),slots[i],tone);
        });
        node(256,75,72,"MUX",armed?local("就绪","ready"):"∅",armed?"ready":"empty");
        line([[327,96],[348,96]],output.length?"done":"empty");
        cell(349,84,49,output.at(-1),output.length?"done":"empty");
        label(212,17,local("索引","index")+" = "+(index??"∅"));
        line([[285,24],[285,71]],index===null?"empty":"value",true);
    });
    modelView();
};
document.head.append(modelScript);
