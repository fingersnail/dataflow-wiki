"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let total,next,t,fm,mh,events,active,reuse;
function init(n,mode){total=n;next=1;t=0;fm=mh=null;events=[];active=[];reuse=mode;}
function reset(){init(3,false);}
function advance(a){
 if(a!=="tick"){init(input("count"),a==="reuse");return;}
 if(events.length===total)return word("已排空。","Pipeline drained.");
 const h=mh!==null,m=fm!==null&&(mh===null||reuse&&h),f=next<=total&&(fm===null||reuse&&m);
 active=[f?next:null,m?fm:null,h?mh:null];t++;
 if(h){events.push(t+"="+(mh-1));mh=null;}
 if(m){mh=fm*2;fm=null;}
 if(f){fm=next+1;next++;}
}
function render(){value("cycle",t);value("stages",active.map(x=>x??empty).join(" / ")||empty);value("slots",[fm,mh].map(x=>x??empty).join(" / "));value("events",events.join(", ")||empty);}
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
