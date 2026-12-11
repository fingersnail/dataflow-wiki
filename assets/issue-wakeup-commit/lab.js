"use strict";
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
function render(){value("cycle",cycle);value("rq",candidates().map(i=>"I"+(i+1)).join(", ")||empty);value("running",state.map((t,i)=>t>0?"I"+(i+1)+" ("+t+")":"").filter(Boolean).join(", ")||empty);value("wb",Object.entries(physical).map(([k,v])=>k+"="+v).join(", ")||empty);value("head",head===4?empty:"I"+(head+1));value("arch",arch);}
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
