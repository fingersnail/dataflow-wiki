"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let slots,hold,next,seq;
function reset(){slots=Array(5).fill(null);hold=new Map();next=1;seq=[];}
function advance(){const j=input("j");if(slots[j-1]!==null)return word("该下标已求值。","Index already evaluated.");
slots[j-1]=j*j;hold.set(j,j*j);
while(hold.has(next)){seq.push(hold.get(next));hold.delete(next++);}}
function render(){value("r",slots.map(x=>x??empty).join(", "));value("hold",[...hold].map(([j,v])=>"("+j+","+v+")").join(", ")||empty);value("next",next<=5?next:empty);value("seq",seq.join(", ")||empty);}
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
