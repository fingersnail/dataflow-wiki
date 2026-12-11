"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let result;
let partition;
function reset(){result=null;partition=[input("m"),input("n"),null];}
function advance(action){
    const m=input("m"),n=input("n"),remoteRows=Math.floor(m/2),remoteCols=Math.floor(n/2);
    partition=[m,n,action];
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
function render(){
    modelView?.();
    ["sent","back","merge","payload","y"].forEach((r,i)=>value(r,result?(Array.isArray(result[i])?"["+result[i].join(", ")+"]":result[i]):empty));}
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

const modelScript = document.createElement("script");
modelScript.src = "../process-diagrams/model-view.js";
modelScript.onload = () => {
    modelView = window.mountModelView(({scene, node, cell, line, strip, label, rect, local}) => {
        const [m,n,mode]=partition;
        const rowMode=mode==="row",cut=rowMode?Math.ceil(m/2):Math.ceil(n/2);
        const cellSize=Math.min(22,177/n), gridY=39;
        const lower=gridY+m*cellSize+23;
        scene(Math.max(196,lower+42), local("矩阵元素按行或列分到两台设备。蓝色属于本地，紫色属于远端。右侧显示跨设备传输的数据；按列切分时每行还需相加。","Split matrix coefficients by rows or columns. Blue stays local and purple runs remotely. The return path carries full output rows or partial sums that must be added locally."));
        label(12,22,"W · "+m+" × "+n);
        for(let j=0;j<m;j++) for(let i=0;i<n;i++){
            const tone=(rowMode?j:i)>=cut?"done":"value";
            rect(12+i*cellSize,gridY+j*cellSize,cellSize-1,cellSize-1,mode?tone:"empty",1);
            if(cellSize>=18)label(12+(i+.5)*cellSize,gridY+(j+.69)*cellSize,1+i+j,"middle","#303a49",10);
        }
        node(213,32,72,local("本地","Local"),"x[]","value");
        node(319,32,76,local("远端","Remote"),mode?(rowMode?"W[j,:]":"W[:,i]"):"∅",mode?"done":"empty");
        line([[286,53],[316,53]],mode?"value":"empty");
        line([[358,75],[358,99],[253,99],[253,78]],mode?"done":"empty");
        label(210,123,local("发送","Send")+" "+(result?result[0]:"—")+" B");
        label(308,123,local("返回","Return")+" "+(result?result[1]:"—")+" B");
        label(211,150,rowMode?local("拼接完整行","Join full rows"):mode?local("逐行加部分和","Add partial sums"):local("请选择切分方式","Choose a partition"));
        label(12,lower+16,"y");strip(38,lower,354,result?result[4]:[],{limit:7,tone:"ready"});
    });
    modelView();
};
document.head.append(modelScript);
