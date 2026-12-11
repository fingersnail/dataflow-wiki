"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({elide,place,shape}){
 const w=[[2,3,0,0],[2,0,3,0],[2,3,4,5]][shape],sum=[0,0],ops=[0,0],rows=[];
 for(let i=0;i<w.length;i++){const pe=place?i%2:Math.floor(i/2),skip=elide&&w[i]===0;
 if(!skip){sum[pe]+=(i+1)*w[i];ops[pe]++;}
 rows.push([(i+1)+'×'+w[i]+(skip?t(' 省略',' skipped'):' → PE'+pe),ops.join(', '),sum.join(', '),'—']);}
 rows.push([t('合并部分和','Combine partial sums'),ops.join(', '),sum.join(', '),sum[0]+sum[1]]);return rows;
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
