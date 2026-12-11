"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({calls, order, omit}) {
  const frames = Array.from({length: calls}, (_, i) => ({
    address: 100 * (i + 1) + 3,
    name: String.fromCharCode(65 + i),
    value: null,
    result: null,
  }));
  const rows = [];
  let peak = 0;
  let allocated = calls;
  function snapshot(event, action) {
    peak = Math.max(peak, frames.filter(frame => frame.value !== null).length);
    const slots = frames.map(frame => frame.address + " → " + (frame.value ?? "∅"));
    const results = frames.filter(frame => frame.result !== null).map(frame => frame.name + "=" + frame.result);
    rows.push([event, allocated ? slots.join(" · ") : "—", peak, results.join(", ") || "—", allocated, action]);
  }
  const tokens = frames.flatMap((frame, i) => [
    {frame, side: "R", value: 3 + 4*i}, {frame, side: "L", value: 8 + 12*i}
  ]);
  if (order !== 0) {
    const firstSide = order === 1 ? "R" : "L";
    tokens.sort((a, b) => Number(a.side !== firstSide) - Number(b.side !== firstSide));
  }
  snapshot(t("分配帧", "Allocate frames"), "—");
  for (const {frame, side, value} of tokens) {
    if (omit && frame === frames[calls-1] && side === "L") continue;
    let action;
    if (frame.value === null) {
      frame.value = value;
      action = t("写入空槽", "Write empty slot") + " " + frame.address + " ← " + value;
    } else {
      const left = side === "L" ? value : frame.value;
      const right = side === "R" ? value : frame.value;
      frame.result = left - right;
      frame.value = null;
      action = t("读取并清空槽", "Read and empty slot") + " " + frame.address + " · " + left + " − " + right + " = " + frame.result;
    }
    snapshot(frame.name + "." + side + " = " + value, action);
  }
  if (frames.every(frame => frame.result !== null)) {
    allocated = 0;
    snapshot(t("调用结束，归还全部帧", "Calls complete; release all frames"), "—");
  }
  return rows;
}
const inputs = [...form.querySelectorAll("[name]")];
const reference = Object.fromEntries(inputs.map(field => [field.name, Number(field.dataset.reference)]));
const position = document.querySelector("#step");
function paint() {
  const settings = Object.fromEntries(inputs.map(field => [field.name, Number(field.value)]));
  const runs = [simulate(reference), simulate(settings)];
  position.max = Math.max(...runs.map(run => run.length)) - 1;
  const step = Number(position.value);
  document.querySelector("#position").textContent = step + " / " + position.max;
  const states = runs.map(run => run[Math.min(step, run.length - 1)]);
  document.querySelectorAll("tbody tr").forEach((row, index) => {
    states.forEach((state, col) => {row.cells[col + 1].textContent = state[index];});
    row.classList.toggle("different", states[0][index] !== states[1][index]);
  });
  document.querySelector("#prev").disabled = step === 0;
  document.querySelector("#next").disabled = step === Number(position.max);
}
form.addEventListener("input", paint);
document.querySelector("#prev").onclick = () => {position.stepDown(); paint();};
document.querySelector("#next").onclick = () => {position.stepUp(); paint();};
form.addEventListener("reset", () => requestAnimationFrame(paint));
paint();
