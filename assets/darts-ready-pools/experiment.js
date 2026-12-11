"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({policy,long,workers}){
 const jobs=['A','B','C','D'].map((name,i)=>({name,left:i?1:long}));
 const queues=Array.from({length:policy?1:workers},()=>[]);jobs.forEach((j,i)=>queues[policy?0:i%workers].push(j));
 const active=Array(workers).fill(null),done=[],rows=[];let tick=0;
 const waiting=()=>queues.map(q=>q.map(j=>j.name).join('')||'∅').join(' / ');
 rows.push([0,waiting(),'—','—']);
 while(done.length<jobs.length){tick++;for(let w=0;w<workers;w++)if(!active[w])active[w]=queues[policy?0:w].shift()||null;
 const running=active.map(j=>j?.name||'—').join(' / ');
 for(let w=0;w<workers;w++){const j=active[w];if(j&&--j.left===0){done.push(j.name);active[w]=null;}}
 rows.push([tick,waiting(),running,done.join('')]);}return rows;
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
