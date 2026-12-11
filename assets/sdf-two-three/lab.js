"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let p,c,cap,q,np,nc,peak,next;
function reset(){p=2;c=3;cap=4;q=[];np=nc=peak=0;next=1;}
function advance(a){
 if(a==="configure"){reset();p=input("p");c=input("c");cap=input("cap");return;}
 if(a==="produce"){if(q.length+p>cap)return word("整批写不下。","Too little room for the batch.");for(let j=0;j<p;j++)q.push(next++);np++;peak=Math.max(peak,q.length);}
 if(a==="consume"){if(q.length<c)return word("队首不够一批。","Too few tokens for one read.");q.splice(0,c);nc++;}
}
function render(){let a=p,b=c;while(b){[a,b]=[b,a%b];}value("vector",c/a+", "+p/a);value("q","["+q.join(",")+"]");value("counts",np+", "+nc);value("peak",peak+" / "+cap);}
function update(action) {
    const invalid = [...document.querySelectorAll("input")].find(el => !el.validity.valid || !Number.isSafeInteger(el.valueAsNumber));
    if (invalid && action !== "reset") { invalid.reportValidity(); return; }
    if (action === "reset") {
        for (const field of document.querySelectorAll("input")) field.value = field.defaultValue;
    }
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
