"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({depth,gap,stall}){
 const stages=Array(depth).fill(null),arr=['2+3','7+4','1+9'],sums=[5,11,10],out=[],rows=[];let sent=0;
 for(let tick=0;out.length<arr.length;tick++){
 const last=stages.at(-1),blocked=stall&&tick>=2&&tick<=3&&last!==null;let input='—';
 if(!blocked){if(last!==null)out.push(sums[last]);stages.pop();const offer=sent<arr.length&&tick>=sent*gap;
 stages.unshift(offer?sent:null);if(offer)input=arr[sent++];}
 rows.push([tick,input,stages.map(j=>j===null?'∅':arr[j]).join(' | '),out.join(', ')||'—',sent*8]);}return rows;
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
