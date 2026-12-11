"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let mem,u,v,ans,alias;
function init(x,mode){mem=x;u=v=ans=null;alias=mode;}
function reset(){init(2,false);}
function advance(a){if(a==="alias"||a==="pure"){init(input("initial"),a==="alias");return;}
 if(a==="F"&&u===null){u=mem+3;if(alias)mem=u;}
 if(a==="G"&&v===null){if(alias&&u===null)return word("G 必须等 F 写完该位置。","G waits for F to write this location.");v=2*mem;}
 if(a==="J"){if(u===null||v===null)return word("J 等待缺少的结果。","J awaits missing results.");ans=u-v;}}
function render(){value("mem",mem);value("slots",[u,v].map(x=>x??empty).join(" / "));value("deps",Number(u===null)+Number(v===null));value("ans",ans??empty);}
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
