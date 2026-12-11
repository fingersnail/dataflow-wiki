"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({group,lat,x}) {
 let b=null,c=null,issues=1;const rows=[[0,'A','—','—',issues]];
 for(let k=1;b===null||c===null;k++){let fired='—';
 if(group&&k>=lat){fired='[B,C]';b=4;c=2*x;}
 if(!group){if(b===null){b=4;fired='B';}else if(k>=lat){c=2*x;fired='C';}}
 if(fired!=='—')issues++;rows.push([k,fired,b??'—',c??'—',issues]);}return rows;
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
