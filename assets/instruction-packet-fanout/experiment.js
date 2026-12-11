"use strict";

const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const label = (chinese, english) => zh ? chinese : english;
const step = form.elements.step;
const addresses = ["M.L", "S.R"];

function state(count, value, sFirst, event) {
  const targets = count === 1 ? ["M.L"] : sFirst ? ["S.R", "M.L"] : addresses;
  const delivered = targets.slice(0, Math.max(event - 1, 0));
  const inFlight = event ? targets.slice(delivered.length) : [];
  let action = label("指令单元请求", "Cell requests issue");
  if (event === 1) action = label("IDENT 执行，形成数据包", "IDENT executes and forms packets");
  if (event >= 2) action = targets[event - 2] || label("已结束，本步无交付", "Finished. No delivery this step.");
  return {value, targets, action, delivered, inFlight};
}

function register(run, address) {
  return run.delivered.includes(address) ? run.value : "∅";
}

function readings(run) {
  return [run.action, run.inFlight.map(a => "(" + run.value + ", " + a + ")").join(" · ") || "—",
    register(run,"M.L"), register(run,"S.R"), run.delivered.includes("M.L") ? "M" : "—", run.delivered.length];
}

function render() {
  const event = Number(step.value);
  const run = state(Number(form.elements.fan.value), form.elements.v.value, form.elements.right.value === "1", event);
  const baseline = readings(state(2, "5", false, event));
  const current = readings(run);
  document.querySelector("#position").textContent = event + " / 3";
  document.querySelector("#event").textContent = run.action;
  document.querySelector("#input").textContent = "IDENT(" + run.value + ")";
  addresses.forEach((address, i) => {
    const transit = run.inFlight.includes(address);
    const delivered = run.delivered.includes(address);
    const packet = document.querySelector("#packet" + i);
    packet.setAttribute("data-position", transit ? "wire" : delivered ? "register" : "off");
    packet.querySelector("text").textContent = run.value + " → " + address;
    document.querySelector("#port" + i).textContent = register(run, address);
    document.querySelector("#wire" + i).classList.toggle("used", run.targets.includes(address));
  });
  form.querySelectorAll("tbody tr").forEach((row, i) => {
    row.cells[1].textContent = baseline[i];
    row.cells[2].textContent = current[i];
    row.classList.toggle("different", baseline[i] !== current[i]);
  });
  document.querySelector("#prev").disabled = !event;
  document.querySelector("#next").disabled = event === 3;
}

form.addEventListener("input", render);
for (const [id, delta] of [["prev",-1],["next",1]]) {
  document.getElementById(id).onclick = () => { step.valueAsNumber += delta; render(); };
}
form.onreset = () => requestAnimationFrame(render);
form.hidden = false;
render();
