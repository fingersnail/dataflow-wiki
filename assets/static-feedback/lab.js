"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let x, v, r, y, permit, history;
function reset() {
    x = 2; v = 0; r = y = null; permit = "ready"; history = [];
}
function missing() {
    const reasons = [];
    if (x === null) reasons.push("x");
    if (v === null) reasons.push("v");
    if (r !== null) reasons.push(word("r 空位","space on r"));
    if (permit !== "ready") reasons.push("ACK(y)");
    return reasons;
}
function advance(action) {
    switch (action) {
    case "unseed": reset(); v = null; break;
    case "inject":
        if (x !== null) return word("x 仍占用。","x is occupied.");
        x = input("operand"); break;
    case "fire":
        if (missing().length) return word("P 等待；数据槽保留原值。","P waits. All slots retain their values.");
        r = y = x + v; x = v = null; permit = "used"; break;
    case "relay":
        if (r === null || v !== null) return word("R 需要 r 有值且 v 有空位。","R needs a value on r and room on v.");
        v = r; r = null; break;
    case "take":
        if (y === null) return word("y 为空。","y is empty.");
        history.push(y); y = null; permit = "flight"; break;
    case "ack":
        if (permit !== "flight") return word("没有在途确认。","No ACK in transit.");
        permit = "ready"; break;
    }
}
function render() {
    modelView?.();
    
    value("slots", [x,v,r,y].map(val => val ?? empty).join(", "));
    value("permit", {ready:word("已到 P","at P"),used:word("已用","spent"),flight:word("在途","in transit")}[permit]);
    value("history", history.join(", ") || empty);
    value("need", missing().join(" + ") || word("可触发","enabled"));
}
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
        const free=permit==="ready", fire=missing().length===0;
        scene(185,local("蓝色边传数值；下方虚线送回输出确认。加法器必须同时收到两个输入，并能交付两个结果。","Blue paths carry values. The dashed return path carries an acknowledgement. The adder needs both inputs and space for both outputs."));
        line([[75,85],[142,85]],x===null?"empty":"value");
        line([[251,85],[328,85]],y===null?"empty":"value");
        line([[185,65],[185,28],[264,28]],r===null?"empty":"value");
        line([[310,28],[310,52],[121,52],[121,76],[141,76]],v===null?"empty":"value");
        line([[365,111],[365,146],[200,146],[200,110]],free?"ready":"wait",true);
        node(10,66,65,"x",x,x===null?"empty":"value");
        node(143,66,108,"P · x + v",fire?local("可执行","ready"):local("等待","waiting"),fire?"ready":"wait");
        node(329,66,66,"y",y,y===null?"empty":"value");
        cell(265,15,43,"R",r===null?"empty":"value");
        label(190,19,"r = "+(r??"∅"));
        label(125,47,"v = "+(v??"∅"));
        label(14,171,"ACK(y) · "+(free?local("已返回","returned"):permit==="flight"?local("在途","in flight"):local("等待消费","await read")));
    });
    modelView();
};
document.head.append(modelScript);
