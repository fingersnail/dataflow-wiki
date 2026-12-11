"use strict";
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
function render(){calls.forEach((c,i)=>value(i?"two":"one","A="+(c.A??empty)+" B="+(c.B??empty)+" J="+(c.done?"✓":enabled(c)?word("已使能","enabled"):word("等待","waiting"))));value("queue",calls.flatMap((c,i)=>enabled(c)?[i+1]:[]).join(", ")||empty);value("out",out.join(", ")||empty);}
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
