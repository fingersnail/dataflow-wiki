"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({groups, order, limit}) {
  const fast = new Map();
  const overflow = new Map();
  const products = [];
  const rows = [];
  let writes = 0;

  function snapshot(event, action) {
    function contents(store) {
      return [...store.values()].map(token => token.label).join(", ") || "—";
    }
    rows.push([event, contents(fast), contents(overflow), writes, products.join(", ") || "—", action]);
  }

  const tokens = [];
  for (let i = 0; i < groups; i++) {
    const key = String.fromCharCode(65 + i);
    for (const [side, value] of [["L", 4+i], ["R", 5+i]]) {
      tokens.push({key, side, value, label: key + "." + side + "=" + value});
    }
  }
  if (order !== 0) {
    const firstSide = order === 1 ? "L" : "R";
    tokens.sort((a, b) => Number(a.side !== firstSide) - Number(b.side !== firstSide));
  }
  snapshot(t("空存储", "Empty store"), "—");
  for (const token of tokens) {
    const {key} = token;
    const waitingPool = fast.has(key) ? fast : overflow.has(key) ? overflow : null;
    let action;
    if (waitingPool) {
      const partner = waitingPool.get(key);
      const left = token.side === "L" ? token : partner;
      const right = token.side === "R" ? token : partner;
      const product = left.value * right.value;
      products.push(product);
      waitingPool.delete(key);
      const location = waitingPool === fast ? t("快速区命中", "Fast hit") : t("溢出区命中", "Overflow hit");
      action = location + " · " + left.value + " × " + right.value + " = " + product;
    } else if (fast.size < limit) {
      fast.set(key, token);
      action = t("未匹配，写入快速区", "No match. Store in fast memory.");
    } else {
      overflow.set(key, token);
      writes++;
      action = t("未匹配，快速区已满，写入溢出区", "No match. Fast memory is full. Write to overflow.");
    }
    snapshot(token.label, action);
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
