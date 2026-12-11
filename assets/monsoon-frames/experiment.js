"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({calls, order, omit}) {
 const frames=Array.from({length:calls},(_,i)=>({address:100*(i+1)+3,name:String.fromCharCode(65+i),value:null,side:null,result:null}));
 let peak=0, allocated=calls;
 const rows=[];
 function record(event) {
   peak=Math.max(peak,frames.filter(f=>f.value!==null).length);
   rows.push([event,allocated?frames.map(f=>f.address+' → '+(f.value??'∅')).join(' · '):'—',peak,frames.filter(f=>f.result!==null).map(f=>f.name+'='+f.result).join(', ')||'—',allocated]);
 }
 record(t('分配帧','Allocate frames'));
 const tokens=frames.flatMap((f,i)=>[{i,side:'R',v:3+4*i},{i,side:'L',v:8+12*i}]);
 if(order) tokens.sort((a,b)=>Number(a.side==='L')-Number(b.side==='L'));
 for(const {i,side,v} of tokens){
   if(omit && i===calls-1 && side==='L')continue;
   const f=frames[i];
   if(f.value===null){f.value=v;f.side=side;}
   else{f.result=side==='L'?v-f.value:f.value-v;f.value=null;f.side=null;}
   record(f.name+'.'+side+' = '+v);
 }
 if(frames.every(f=>f.result!==null)){allocated=0;record(t('调用结束，归还全部帧','Calls complete; release all frames'));}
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
