"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({buckets,calls,order}){
 const pools=Array.from({length:buckets},()=>[]),out=[],rows=[];let probes=0;
 const tokens=Array.from({length:calls},(_,i)=>i),partners=order?[...tokens].reverse():tokens;
 function arrive(i,side,value){const bucket=i%buckets,pool=pools[bucket],name=String.fromCharCode(65+i);
 let pos=-1;for(let k=0;k<pool.length;k++){probes++;if(pool[k].i===i&&pool[k].side!==side){pos=k;break;}}
 if(pos<0)pool.push({i,side,value});else{const other=pool.splice(pos,1)[0];out.push(name+'='+(side==='L'?value-other.value:other.value-value));}
 rows.push(['U.'+side+','+name+','+value,bucket,pool.map(x=>String.fromCharCode(65+x.i)+'.'+x.side).join(', ')||'∅',probes,out.join(', ')||'—']);}
 for(const i of tokens)arrive(i,'R',3+i);for(const i of partners)arrive(i,'L',8+2*i);return rows;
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
