"use strict";
let modelView;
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
function render(){
    modelView?.();
    value("arr","["+slots.map(x=>x??empty).join(", ")+"]");value("iteration",j<=slots.length?j:empty);value("pending",waiting??empty);value("reply",reply??empty);value("s",sum);value("out",j>slots.length?sum:empty);}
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
        scene(178,local("按下标写入单赋值数组。循环依次读取 A[j]；提前写入更大下标会保留该值，但不会唤醒当前的加法。","Write an array slot by index. The loop reads A[j] in order. Writing a later slot preserves that value but does not wake the current addition."));
        label(12,25,"A[j]");
        if(slots.length) slots.forEach((v,i)=>{
            const x=65+i*54;
            label(x+22,22,"j="+(i+1),"middle");
            cell(x,31,45,v,v!==null?"value":waiting===i+1?"wait":"empty");
            if(j===i+1) line([[x+22,58],[x+22,68],[64,68],[64,91]],waiting?"wait":"value");
        });
        node(10,95,108,local("读 A[j]","Read A[j]"),j<=slots.length?"j = "+j:local("结束","done"),waiting?"wait":"value");
        line([[119,116],[160,116]],reply===null?"empty":"ready");
        node(161,95,85,local("回复","Reply"),reply,reply===null?"empty":"ready");
        line([[246,116],[286,116]],reply===null?"empty":"ready");
        node(287,95,109,local("累加值","Running sum"),sum,j>slots.length?"done":"value");
        label(12,162,waiting?local("当前等候 A[","Waiting for A[")+waiting+"]":local("就绪的回复可以送给加法器。","An available reply can enter the adder."));
    });
    modelView();
};
document.head.append(modelScript);
