"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({ops,size,x}){
 let value=x,packets=0;const rows=[[t('输入','Input'),value,t('首块','First block'),packets]];
 for(let k=0;k<ops;k++){const mul=k%2===1;value=mul?2*value:value+1;
 const last=k+1===ops,boundary=(k+1)%size===0&&!last;if(boundary)packets++;
 rows.push([(k+1)+(mul?' ×2':' +1'),value,last?t('外部结果','External result'):boundary?t('下一块的包','Packet to next block'):t('本块寄存器','Local register'),packets]);}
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
