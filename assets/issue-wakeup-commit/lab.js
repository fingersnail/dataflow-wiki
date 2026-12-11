"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let cycle,latency,state,physical,head,arch;
const dest=["P8","P10","P9","P11"];
function reset(){cycle=0;latency=input("lat");state=[-1,-1,-1,-1];physical={};head=0;arch=0;}
function candidates(){return [0,1,2,3].filter(i=>state[i]===-1&&(i!==1||"P8" in physical)&&(i!==3||"P9" in physical));}
function advance(a){
    if(a==="commit"){
        if(head>=4||state[head]!==0)return word("队首尚无可提交结果。","No completed head to retire.");
        if(head===0||head===2)arch=physical[dest[head]];head++;return;
    }
    const ready=candidates(),i=a==="old"?ready[0]:ready.at(-1);
    if(i!==undefined)state[i]=i===0?latency:1;
    cycle++;
    for(let j=0;j<4;j++)if(state[j]>0&&--state[j]===0){
        physical[dest[j]]=[6,physical.P8+1,9,physical.P9+1][j];
    }
}
function render(){
    modelView?.();
    value("cycle",cycle);value("rq",candidates().map(i=>"I"+(i+1)).join(", ")||empty);value("running",state.map((t,i)=>t>0?"I"+(i+1)+" ("+t+")":"").filter(Boolean).join(", ")||empty);value("wb",Object.entries(physical).map(([k,v])=>k+"="+v).join(", ")||empty);value("head",head===4?empty:"I"+(head+1));value("arch",arch);}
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
        scene(260,local("每列是一条指令。上方两条边分别跟踪重命名后的生产者标签。执行可以越过等待的指令；下方的提交指针按程序次序前移。","Each column is an instruction. The two arrows track renamed producer tags. Execution may bypass a waiting instruction; the retirement head advances in program order."));
        const ready=candidates();
        [[0,1,"P8"],[2,3,"P9"]].forEach(([from,to,tag])=>{
            const x1=54+from*99, x2=54+to*99, tone=tag in physical?"ready":"empty";
            line([[x1,72],[x1,40],[x2,40],[x2,69]],tone);
            label((x1+x2)/2,32,tag+"="+(physical[tag]??"∅"),"middle");
        });
        state.forEach((v,i)=>{
            const x=9+i*99,tone=i<head?"done":v===0?"value":v>0||ready.includes(i)?"ready":"wait";
            const title=i<head?local("已提交","retired"):v===0?local("已写回","written"):v>0?"t − "+v:ready.includes(i)?local("就绪","ready"):local("等标签","wait");
            node(x,73,89,"I"+(i+1)+" → "+dest[i],title,tone);
            line([[x+44,116],[x+44,138]],v===0?"value":"empty");
            cell(x+9,141,72,physical[dest[i]],v===0?"value":"empty");
            if(head===i){line([[x+44,211],[x+44,169]],"done");label(x+44,229,local("提交头","ROB head"),"middle");}
        });
        label(12,252,"t = "+cycle+"     "+local("架构寄存器","Architectural register")+" = "+arch);
    });
    modelView();
};
document.head.append(modelScript);
