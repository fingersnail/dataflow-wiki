"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let seed, done, ports, answer, stream;
function reset(){seed=null;done=new Set();ports=[null,null];answer=null;stream=[];}
function advance(action){
    if(action==="start"){reset();seed=input("seed");return;}
    if(seed===null)return word("先复制输入。","Fork the input first.");
    if(done.has(action))return word("本轮已执行。","Already executed in this run.");
    if(action==="S"){
        if(ports.includes(null))return word("缺少指定端口的值。","A designated port is empty.");
        answer=ports[0]-ports[1];ports=[null,null];
    }else{
        const left=action==="A", result=left?seed+1:2*seed;
        ports[left?0:1]=result;stream.push(result);
    }
    done.add(action);
}
function render(){value("pair",ports.map(v=>v??empty).join(", "));value("answer",answer??empty);value("log",stream.join(", ")||empty);
value("ready",seed===null?empty:["A","B","S"].filter(n=>!done.has(n)&&(n!=="S"||!ports.includes(null))).join(", ")||empty);}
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
