"use strict";
let modelView;

const word = (zh, en) => document.documentElement.lang === "en" ? en : zh;
const program = document.getElementById("program");
const capacity = document.getElementById("cap");
const statusLine = document.getElementById("status");
const channels = ["X", "Y"];
const names = ["P", "Q"];
let queues, reads, position;

function reset() {
    queues = [program.value === "seeded" ? [1] : [], []];
    reads = [[], []];
    position = [0, 0];
}

function operation(actor) {
    const step = position[actor];
    if (program.value === "exchange") {
        if (step === 4) return "done";
        return step < 2 ? "write" : "read";
    }
    return step % 2 === 0 ? "read" : "write";
}

function outputValue(actor) {
    if (program.value === "exchange") return (position[actor] + 1) * (actor === 0 ? 1 : 10);
    return reads[actor].at(-1) + 1;
}

function nextInstruction(actor) {
    const op = operation(actor);
    if (op === "done") return word("结束", "done");
    if (op === "read") return word("读 ", "read ") + channels[1 - actor];
    return word("写 ", "write ") + channels[actor] + " ← " + outputValue(actor);
}

function advance(actor) {
    const op = operation(actor);
    if (op === "done") return word("进程已结束。", "Process has terminated.");
    const outgoing = queues[actor];
    const incoming = queues[1 - actor];
    if (op === "read") {
        if (!incoming.length) return word("指定的读通道为空。", "Designated read channel is empty.");
        reads[actor].push(incoming.shift());
    } else {
        if (capacity.valueAsNumber && outgoing.length >= capacity.valueAsNumber) {
            return word("写等待空位；程序位置不变。", "Write waits for space. Program position unchanged.");
        }
        outgoing.push(outputValue(actor));
    }
    position[actor]++;
    return "";
}

function show() {
    modelView?.();
    
    const sequences = lists => lists.map(q => "[" + q.join(",") + "]").join(" / ");
    document.getElementById("v-xy").textContent = sequences(queues);
    document.getElementById("v-reads").textContent = sequences(reads);
    document.getElementById("v-pc").textContent = names.map((p, i) => p + " " + nextInstruction(i)).join(" / ");
}

function restart() {
    reset();
    show();
    statusLine.textContent = "";
}

document.getElementById("controls").hidden = false;
program.addEventListener("change", restart);
capacity.addEventListener("input", () => modelView?.());
document.querySelector("nav").addEventListener("click", event => {
    const action = event.target.closest("button[data-action]")?.dataset.action;
    if (!action) return;
    if (action === "reset") { restart(); return; }
    if (!capacity.reportValidity()) return;
    if (capacity.valueAsNumber > 0 && queues.some(q => q.length > capacity.valueAsNumber)) {
        statusLine.textContent = word("新容量小于已有队列长度。请调高容量或复位。", "Capacity is below the current queue length. Increase it or reset.");
        return;
    }
    statusLine.textContent = advance(names.indexOf(action));
    show();
});
restart();

const modelScript = document.createElement("script");
modelScript.src = "../process-diagrams/model-view.js";
modelScript.onload = () => {
    modelView = window.mountModelView(({scene, node, cell, line, strip, label, rect, local}) => {
        scene(188,local("P 写 X、读 Y；Q 写 Y、读 X。两条箭头的方向相反。格内按队首到队尾排列；空格表示等待到达的 token。","P writes X and reads Y; Q writes Y and reads X. Arrows run in opposite directions. Cells show head-to-tail order; empty cells await tokens."));
        names.forEach((name,i)=>{
            const op=operation(i);
            const blocked=op==="read"&&!queues[1-i].length || op==="write"&&capacity.valueAsNumber>0&&queues[i].length>=capacity.valueAsNumber;
            node(i?322:9,73,76,name,op==="done"?local("结束","done"):blocked?local("阻塞","blocked"):local("可运行","ready"),op==="done"?"done":blocked?"wait":"ready");
        });
        label(127,19,"X   P → Q");strip(106,29,200,queues[0],{capacity:Math.max(1,capacity.valueAsNumber||0,queues[0].length),limit:7});
        line([[47,70],[47,57],[358,57],[358,70]],queues[0].length?"value":"empty");
        line([[357,116],[357,132],[48,132],[48,116]],queues[1].length?"value":"empty");
        label(127,151,"Y   Q → P");strip(106,158,200,queues[1],{capacity:Math.max(1,capacity.valueAsNumber||0,queues[1].length),limit:7});
    });
    modelView();
};
document.head.append(modelScript);
