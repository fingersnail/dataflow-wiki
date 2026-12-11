"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let result;
function reset(){result=null;}
function advance(action){
    const m=input("m"),n=input("n"),remoteRows=Math.floor(m/2),remoteCols=Math.floor(n/2);
    const rows=Array.from({length:m},(_,j)=>Array.from({length:n},(_,i)=>(1+i+j)*(i+1)));
    const sum=a=>a.reduce((t,x)=>t+x,0);
    const whole=rows.map(sum);
    if(action==="row"){
        const payload=whole.slice(m-remoteRows);
        result=[4*n,4*payload.length,0,payload,whole.slice(0,m-remoteRows).concat(payload)];
    }else{
        const cut=n-remoteCols,partial=rows.map(r=>sum(r.slice(cut)));
        result=[4*remoteCols,4*m,m,partial,rows.map((r,j)=>sum(r.slice(0,cut))+partial[j])];
    }
}
function render(){["sent","back","merge","payload","y"].forEach((r,i)=>value(r,result?(Array.isArray(result[i])?"["+result[i].join(", ")+"]":result[i]):empty));}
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
