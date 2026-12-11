"use strict";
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
