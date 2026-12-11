"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let pc, queues, reads;
function reset(){pc=[0,0];queues=[[],[]];reads=[[],[]];}
function advance(actor){
    const i=actor==="P"?0:1, j=1-i,step=pc[i],cap=input("cap");
    if(step===4)return word("进程已结束。","Process has terminated.");
    if(step<2){
        if(cap && queues[i].length>=cap)return word("写等待空位；程序位置不变。","Write waits for space; program position unchanged.");
        queues[i].push((step+1)*(i?10:1));
    }else{
        if(!queues[j].length)return word("指定的读通道为空。","Designated read channel is empty.");
        reads[i].push(queues[j].shift());
    }
    pc[i]++;
}
function render(){const seq=q=>"["+q.join(",")+"]";
value("xy",queues.map(seq).join(" / "));value("reads",reads.map(seq).join(" / "));
value("pc",pc.map((s,i)=>(i?"Q ":"P ")+(s<2?"write "+(i?"Y":"X"):s<4?"read "+(i?"X":"Y"):word("结束","done"))).join(" / "));}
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
