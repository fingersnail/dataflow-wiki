"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let queue, lanes, turn, output, width, stride;
function reset(){width=input("width");stride=input("stride");queue=[];lanes=[[],[]];turn=0;output=[];}
function advance(action){
    if(stride>width)return word("步长不能超过本实验的窗口宽度，请调整后复位。","Choose a stride at most the window width, then reset.");
    if(action==="send"){queue.push(input("sample"));return;}
    if(action==="fire"){
        if(queue.length<width)return word("窗口未满，输入保留。","Window incomplete; input retained.");
        const sum=queue.slice(0,width).reduce((a,b)=>a+b,0);
        queue.splice(0,stride);lanes[0].push(sum);lanes[1].push(-sum);return;
    }
    if(!lanes[turn].length)return word("指定分支尚无数据。","Selected lane is empty.");
    output.push(lanes[turn].shift());turn=1-turn;
}
const list=xs=>"["+xs.join(", ")+"]";
function render(){value("rates",width+" / "+stride);value("q",list(queue));value("branches",lanes.map(list).join(" / "));value("next",turn?"−":"+");value("out",list(output));}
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
