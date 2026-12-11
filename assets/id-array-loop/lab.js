"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let slots,j,sum,waiting,reply;
function reset(){slots=Array(input("n")).fill(null);j=1;sum=0;waiting=null;reply=null;}
function advance(a){
    if(a==="write"){
        const k=input("k");
        if(k>slots.length)return word("下标越界。","Index outside array.");
        if(slots[k-1]!==null)return word("该元素已经定义。","Element already defined.");
        slots[k-1]=input("x");
        if(waiting===k){reply=slots[k-1];waiting=null;}return;
    }
    if(j>slots.length)return word("循环已退出。","Loop has exited.");
    if(a==="read"){
        if(reply!==null||waiting!==null)return word("本轮已有读取。","This iteration already has a read.");
        if(slots[j-1]===null)waiting=j;else reply=slots[j-1];return;
    }
    if(reply===null)return word("加法等待本轮的元素回复。","Addition awaits this iteration’s reply.");
    sum+=reply;j++;reply=null;
}
function render(){value("arr","["+slots.map(x=>x??empty).join(", ")+"]");value("iteration",j<=slots.length?j:empty);value("pending",waiting??empty);value("reply",reply??empty);value("s",sum);value("out",j>slots.length?sum:empty);}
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
