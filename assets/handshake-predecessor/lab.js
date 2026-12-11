"use strict";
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
function render(){const yn=b=>b?word("是","yes"):word("否","no");value("route",call?.port??empty);value("idx",index??empty);value("slots",slots.map(x=>x??empty).join(" / "));value("valid",yn(index!==null&&slots[index]!==null));value("all",yn(slots.every(x=>x!==null)));value("out","["+output.join(", ")+"]");}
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
