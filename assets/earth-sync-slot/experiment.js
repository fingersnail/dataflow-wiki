"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({count,delay,missing}) {
 const frame=[];let remaining=count,ready='∅',answer='—';const rows=[];
 const record=event=>rows.push([event,frame.join(', ')||'∅',remaining,ready,answer]);
 record(t('分配帧','Allocate frame'));
 for(let i=0;i<count;i++){frame.push(2*(i+1));record(t('写入','Write')+' '+frame.at(-1));if(missing&&i===count-1)break;remaining--;if(remaining===0){ready='C';remaining=count;}record(t('信号','Signal')+' '+(i+1));}
 if(ready==='C'){for(let i=0;i<delay;i++)record(t('EU 忙','EU busy'));ready='∅';answer=frame.reduce((a,b)=>a+b);record(t('EU 取 C 并求和','EU takes C and sums'));}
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
