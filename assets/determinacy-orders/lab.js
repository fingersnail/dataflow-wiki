"use strict";
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const empty = "—";
let seed, done, ports, answer, arrivals;

function reset() {
    seed = null;
    done = new Set();
    ports = [null, null];
    answer = null;
    arrivals = [];
}

function advance(action) {
    if (action === "start") {
        reset();
        seed = document.getElementById("seed").valueAsNumber;
        return;
    }
    if (seed === null) return word("先复制输入。", "Fork the input first.");
    if (done.has(action)) return word("本轮已执行。", "Already executed in this run.");
    if (action === "S") {
        const missing = ["L", "R"].filter((_, i) => ports[i] === null);
        if (missing.length) return word("S 等待端口 ", "S is waiting for port ") + missing.join(" + ") + ".";
        answer = ports[0] - ports[1];
        ports = [null, null];
    } else {
        const left = action === "A";
        const result = left ? seed + 1 : 2 * seed;
        ports[left ? 0 : 1] = result;
        arrivals.push({source: action, value: result});
    }
    done.add(action);
}

const draw = window.mountModelView(({scene, node, cell, line, label, local}) => {
    scene(252,local("上图的值停在 L、R，直到 S 取走两项。下图每到一项即转发。数值下方的字母标明来源。","Above, values stay at L and R until S consumes both. Below, each arrival is forwarded immediately. Letters beneath the output track its source."));
    label(12,18,local("固定端口 · 输入","Fixed ports · input") + " x = " + (seed ?? empty));
    for (const [i, name] of ["A","B"].entries()) {
        const y = 30 + 48*i;
        const tone = done.has(name) ? "done" : seed === null ? "empty" : "ready";
        cell(10,y,98,i ? "B · 2x" : "A · x+1",tone);
        line([[109,y+13],[150,y+13]], ports[i] === null ? "empty" : "value");
        cell(153,y,66,(i ? "R" : "L") + "  " + (ports[i] ?? empty),ports[i] === null ? "empty" : "value");
        line([[221,y+13],[236,y+13],[247,59+16*i],[264,59+16*i]]);
    }
    node(267,44,128,"S · L − R",answer ?? empty,answer !== null ? "done" : ports.includes(null) ? "wait" : "ready");
    label(12,145,local("逐项转发","Forward on arrival"));
    for (const [i, name] of ["A","B"].entries()) {
        const y = 156+48*i;
        cell(10,y,58,name,done.has(name) ? "done" : "empty");
        line([[69,y+13],[99,y+13],[123,192],[144,192]]);
    }
    cell(147,179,80,local("合并","Merge"),"value");
    line([[229,192],[257,192]]);
    label(267,167,local("输出次序","Output order"));
    for (let i = 0; i < 2; i++) {
        const event = arrivals[i], x = 261+62*i;
        cell(x,180,57,event?.value ?? empty,event ? "done" : "empty");
        if (event) label(x+29,226,event.source,"middle");
    }
});

function render() {
    draw();
    const enabled = ["A","B","S"].filter(name => seed !== null && !done.has(name) && (name !== "S" || !ports.includes(null)));
    const fields = {
        "enabled-nodes": enabled.join(", ") || empty,
        "v-ready": enabled.join(", ") || empty,
        "v-pair": ports.map(v => v ?? empty).join(", "),
        "v-answer": answer ?? empty,
        "v-log": arrivals.map(event => event.value).join(", ") || empty
    };
    for (const [id, text] of Object.entries(fields)) document.getElementById(id).textContent = text;
}
document.getElementById("controls").hidden = false;
document.querySelector("nav").addEventListener("click", event => {
    const action = event.target.closest("button[data-action]")?.dataset.action;
    if (!action) return;
    const input = document.getElementById("seed");
    if (action === "start" && (!input.reportValidity() || !Number.isSafeInteger(input.valueAsNumber))) return;
    const message = action === "reset" ? reset() : advance(action);
    document.getElementById("status").textContent = message || "";
    render();
});
reset();
render();
