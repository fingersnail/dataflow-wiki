"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let capacity,products,inputs,held,sum,done;
function reset(){capacity=input("cap");products=[];inputs=[];held=null;sum=0;done=0;}
function advance(action){
    if(action==="send"){
        if(products.length===capacity)return word("乘积缓冲已满，本次未读取。","Full product buffer; no input read.");
        inputs.push(input("x"));products.push(input("x")*5);return;
    }
    if(action==="eval"){
        if(held!==null)return word("上一轮反馈仍在通道内。","Previous feedback still occupies the channel.");
        if(!products.length)return word("等待乘积。","Waiting for a product.");
        const p=products.shift();held=sum+(p>10?p:0);return;
    }
    if(held!==null){sum=held;held=null;done++;}
}
function render(){const list=a=>"["+a.join(", ")+"]";value("accepted",list(inputs));value("buf",list(products));value("held",held??empty);value("sum",sum);value("steps",done);}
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

const viewScript = document.createElement("script");
viewScript.src = "./flow-view.js";
viewScript.onload = () => window.connectDynamaticView(() => ({
    capacity, products, inputs, held, sum,
    lastEdge: typeof lastEdge === "undefined" ? null : lastEdge
}));
document.head.append(viewScript);
