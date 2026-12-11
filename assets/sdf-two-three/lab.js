"use strict";
let modelView;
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
function render(){
    modelView?.();
    let a=p,b=c;while(b){[a,b]=[b,a%b];}value("vector",c/a+", "+p/a);value("q","["+q.join(",")+"]");value("counts",np+", "+nc);value("peak",peak+" / "+cap);}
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

const modelScript = document.createElement("script");
modelScript.src = "../process-diagrams/model-view.js";
modelScript.onload = () => {
    modelView = window.mountModelView(({scene, node, cell, line, strip, label, rect, local}) => {
        const canWrite=q.length+p<=cap, canRead=q.length>=c;
        node(13,15,112,"P · +"+p,canWrite?local("可写","can write"):local("满","no room"),canWrite?"ready":"wait");
        node(283,15,112,"C · −"+c,canRead?local("可读","can read"):local("等待","waiting"),canRead?"ready":"wait");
        const cols=10, width=38, rows=Math.ceil(cap/cols);
        const tail=Math.min(q.length,cap-1);
        const tx=32+(tail%cols)*width, ty=100+Math.floor(tail/cols)*32;
        line([[68,58],[68,70],[tx,70],[tx,ty-2]],canWrite?"value":"empty",!canWrite,canWrite);
        line([[32,98],[32,84],[337,84],[337,59]],canRead?"ready":"empty",!canRead,canRead);
        scene(154+rows*32,local("从左侧队首读取。绿色格凑足一次消费，蓝色是其他已到达的 token，点是空位。生产者必须一次写入一整批。","Read from the left-hand head. Green cells form a complete read batch, blue cells hold other tokens and dots mark free slots. A producer must write its whole batch."));
        for(let i=0;i<cap;i++) cell(15+(i%cols)*width,100+Math.floor(i/cols)*32,width-3,q[i]??"·",q[i]===undefined?"empty":canRead&&i<c?"ready":"value");
        label(15,134+rows*32,local("队首","Head")+"   "+(q[0]??"∅")+"        "+local("剩余空位","Free slots")+"   "+(cap-q.length));
    });
    modelView();
};
document.head.append(modelScript);
