"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let queue, pending, lanes, turn, output, width, stride;
function reset() {
    width = input("width");
    stride = input("stride");
    queue = [];
    pending = [[], []];
    lanes = [[], []];
    turn = 0;
    output = [];
}
function advance(action) {
    if (stride > width) return word("步长超过宽度，请调整后复位。", "Choose a stride at most the width, then reset.");
    if (action === "send") {
        queue.push(input("sample"));
    } else if (action === "fire") {
        if (queue.length < width) return word("窗口未满，输入保留。", "Window incomplete; input retained.");
        const sum = queue.slice(0, width).reduce((a, b) => a + b, 0);
        queue.splice(0, stride);
        for (const branch of pending) branch.push(sum);
    } else if (action === "identity" || action === "negate") {
        const branch = action === "identity" ? 0 : 1;
        if (!pending[branch].length) return word("该分支没有待算的和。", "No sum waiting at this branch.");
        const sum = pending[branch].shift();
        lanes[branch].push(branch === 0 ? sum : -sum);
    } else if (action === "join") {
        if (!lanes[turn].length) return word("轮到的分支没有结果，汇合等待。", "The designated branch has no result. The join waits.");
        output.push(lanes[turn].shift());
        turn = 1 - turn;
    }
}
const list = xs => "[" + xs.join(", ") + "]";
function render() {
    modelView?.();
    
    value("rates", width + " / " + stride);
    value("q", list(queue));
    value("pending", pending.map(list).join(" / "));
    value("branches", lanes.map(list).join(" / "));
    value("next", turn ? word("取负", "Negate") : word("恒等", "Identity"));
    value("out", list(output));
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
        scene(222,local("蓝色输入位于下一个窗口，前面的元素先移出。窗口和复制到两路，汇合器每次只接收轮到的分支。","Blue input values belong to the next window, oldest first. Its sum is duplicated to both lanes. The join accepts only the lane whose turn it is."));
        label(12,23,local("输入窗口","Window")+"   w="+width+" · s="+stride);
        strip(13,33,381,queue,{capacity:Math.max(width,queue.length),limit:8,tone:i=>i<width?"value":"empty"});
        const full=queue.length>=width&&stride<=width;
        node(13,104,67,"Σ",full?queue.slice(0,width).reduce((a,b)=>a+b,0):"∅",full?"ready":"empty");
        [0,1].forEach(i=>{
            const y=i?151:78;
            line([[80,124],[98,124],[98,y+17],[111,y+17]],pending[i].length?"value":"empty");
            node(113,y-3,69,i?"−s":"s",pending[i][0],pending[i].length?"value":"empty");
            line([[183,y+17],[201,y+17]],lanes[i].length?"ready":"empty");
            cell(202,y+4,55,lanes[i][0],lanes[i].length?"ready":"empty");
            line([[258,y+17],[281,y+17],[281,123],[307,123]],turn===i?"ready":"empty",turn!==i);
        });
        node(309,102,85,local("轮到","Turn"),turn?"−s":"s","ready");
        label(12,210,local("输出","Output")+"   "+(output.slice(-9).join(" → ")||"∅"));
    });
    modelView();
};
document.head.append(modelScript);
