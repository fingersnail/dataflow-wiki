"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({n,frames}){
 const stack=[],rows=[];let value=1,muls=0,external='—';
 const record=(e,d)=>rows.push([e,stack.join(' → ')||'∅',d,muls,external]);record(t('开始','Start'),'—');
 for(let i=n;i>=0;i--){if(stack.length===frames){record(t('等待空帧','Waiting for a free frame'),'—');return rows;}stack.push(i);record('F('+i+')','—');}
 while(stack.length){const arg=stack.pop();if(arg){value*=arg;muls++;}const dest=stack.length?'F('+stack.at(-1)+')':t('外部','External');if(!stack.length)external=value;record(t('返回 ','Return ')+value,dest);}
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
