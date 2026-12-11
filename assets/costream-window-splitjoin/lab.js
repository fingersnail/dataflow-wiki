"use strict";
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
