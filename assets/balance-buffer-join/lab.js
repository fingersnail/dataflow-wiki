"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let l,d,ii,t,queues,joined,peak,arr;
function start(lag,delay,stride){l=lag;d=delay;ii=stride;t=0;queues=[[],[]];joined=[];peak=0;arr=[];}
function reset(){start(3,0,1);}
function advance(a){if(a==="apply"){start(input("slow"),input("extra"),input("interval"));return;}
 if(joined.length===5)return;t++;
 arr=[1+d,l].map((delay,i)=>{const at=t-delay;if(at<0||at%ii||at/ii>=5)return empty;const id=at/ii+1;queues[i].push(id);return id;});
 while(queues[0].length&&queues[1].length){joined.push(queues[0].shift());queues[1].shift();}
 peak=Math.max(peak,queues[0].length+queues[1].length);}
function render(){value("time",t);value("arr",arr.join(" / ")||empty);value("q",queues.map(q=>"["+q.join(",")+"]").join(" / "));value("peak",peak);value("pairs",joined.join(", ")||empty);}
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
