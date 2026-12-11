"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let slots,lists,replies,request;
function reset(){slots=[null,null];lists=[[],[]];replies=[];request=0;}
function advance(a){const i=input("slot")-1;
if(a==="read"){const id="R"+(++request);if(slots[i]===null)lists[i].push(id);else replies.push(id+"="+slots[i]);return;}
if(slots[i]!==null)return word("错误：槽已定义；该写入不合法。","Error: slot already defined; illegal store.");
slots[i]=input("data");for(const id of lists[i])replies.push(id+"="+slots[i]);lists[i]=[];}
function render(){value("slots",slots.map(x=>x??empty).join(" / "));value("pending",lists.map(l=>"["+l.join(",")+"]").join(" / "));value("replies",replies.join(", ")||empty);}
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
