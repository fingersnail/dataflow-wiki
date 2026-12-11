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
    modelView = window.mountModelView(({scene, node, cell, line, label, local}) => {
        const needs = missing();
        const tone = val => val === null ? "empty" : "value";
        const permission = {
            used: [333, local("许可已用", "spent")],
            flight: [242, local("确认在途", "in transit")],
            ready: [157, local("许可在 P", "at P")]
        }[permit];
        scene(227, local("实线传数值。C 取走 y 后发回确认，沿下方虚线把 y 的空位许可还给 P。",
            "Solid arrows carry values. After taking y, C returns permission for that slot to P along the dashed path."));

        line([[72,119],[125,119]], tone(x));
        line([[202,96],[202,30],[245,30]], tone(r));
        line([[291,30],[318,30],[318,71],[157,71],[157,96]], tone(v));
        line([[222,119],[331,119]], tone(y));
        line([[364,140],[364,172],[174,172],[174,140]], "wait", true);

        node(10,98,62,"x",x,tone(x));
        node(126,98,94,"P · x + v",needs.length ? local("等待","waiting") : local("可触发","enabled"),needs.length ? "wait" : "ready");
        cell(246,17,44,"R",r !== null && v === null ? "ready" : "empty");
        label(201,21,"r = " + (r ?? "∅"),"middle");
        label(236,63,"v = " + (v ?? "∅"),"middle");
        label(277,110,"y = " + (y ?? "∅"),"middle");
        node(332,98,69,"C",local("已取 ","took ") + (history.at(-1) ?? "∅"),history.length ? "done" : "empty");
        cell(permission[0]-33,156,66,permission[1],permit === "ready" ? "ready" : "wait");
        label(12,177,"ACK(y)");
        label(12,210,needs.length ? local("P 等待：","P needs: ") + needs.join(" + ") : local("P 可以触发","P can fire"));
    });
    modelView();
};
document.head.append(modelScript);
