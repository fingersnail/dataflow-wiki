"use strict";
let modelView;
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
function render(){
    modelView?.();
    value("slots",slots.map(x=>x??empty).join(" / "));value("pending",lists.map(l=>"["+l.join(",")+"]").join(" / "));value("replies",replies.join(", ")||empty);}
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
        scene(222,local("每个元素有独立的等候名单。写入一个空元素时，值沿着该行返回给所有挂起的读请求。满元素可直接回复后续读取。","Each element owns a waiting list. Writing an empty slot returns its value to all parked readers in that row. Later reads of a full slot receive an immediate reply."));
        slots.forEach((v,i)=>{
            const y=16+i*77, names=lists[i], n=names.length;
            label(12,y+14,local("等候","Parked")+" · "+(i+1));
            strip(12,y+22,146,names,{limit:3,tone:"wait"});
            line([[164,y+34],[194,y+34]],n?"wait":"empty");
            node(196,y+13,78,"A["+(i+1)+"]",v,v===null?"empty":"value");
            line([[275,y+34],[302,y+34]],v===null?"empty":"ready");
            cell(305,y+20,82,v===null?local("等写入","wait"):local("可回复","reply"),v===null?"wait":"ready");
        });
        label(13,182,local("已送达的回复","Replies delivered"));
        strip(12,190,383,replies,{tone:"done",limit:6});
    });
    modelView();
};
document.head.append(modelScript);
