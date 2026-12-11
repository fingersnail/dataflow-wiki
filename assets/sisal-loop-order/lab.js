"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let items,squares,prefix;
function reset(){items=Array.from({length:5},(_,k)=>input("x")+k);squares=Array(5).fill(null);prefix=Array(5).fill(null);}
function advance(){const k=input("j")-1;squares[k]=items[k]**2;
    if(k>0&&prefix[k-1]===null)return word("平方已可用；前缀等待前一轮。","Square available; prefix waits for its predecessor.");
    prefix[k]=(k===0?0:prefix[k-1])+items[k];
}
function render(){const list=a=>"["+a.map(v=>v??empty).join(", ")+"]";value("a",list(items));value("map",list(squares));value("prefix",list(prefix));const k=prefix.indexOf(null);value("need",k<0?empty:"J="+(k+1));}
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
