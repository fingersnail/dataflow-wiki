"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({groups,order,limit}){
 const fast=new Map(),slow=new Map(),out=[],rows=[];let writes=0;
 const record=e=>rows.push([e,[...fast.keys()].join(', ')||'—',[...slow.keys()].join(', ')||'—',writes,out.join(', ')||'—']);
 record(t('空存储','Empty store'));const tokens=[];
 for(let i=0;i<groups;i++)tokens.push([i,0],[i,1]);if(order)tokens.sort((a,b)=>a[1]-b[1]);
 for(const [i,r] of tokens){const key=String.fromCharCode(65+i),v=r?5+i:4+i;
 if(!r){if(fast.size<limit)fast.set(key,v);else{slow.set(key,v);writes++;}}
 else{const pool=fast.has(key)?fast:slow;out.push(pool.get(key)*v);pool.delete(key);}record(key+(r?'.R':'.L')+'='+v);}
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
