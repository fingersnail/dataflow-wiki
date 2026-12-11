"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({depth,side,drop}){
 function tree(d){return d?{c:[tree(d-1),tree(d-1)]}:{v:5};}
 function copy(node){if(!node.c)return {v:9};const c=node.c.slice();c[side]=copy(c[side]);return {c};}
 function seen(root){const set=new Set();function visit(n){if(!n||set.has(n))return;set.add(n);if(n.c)n.c.forEach(visit);}visit(root);return set;}
 function read(root){if(!root)return '—';while(root.c)root=root.c[side];return root.v;}
 let old=tree(depth),fresh=null;const rows=[];
 function log(e){const a=seen(old),b=seen(fresh);rows.push([e,new Set([...a,...b]).size,[...b].filter(x=>a.has(x)).length,read(old),read(fresh)]);}
 log(t('旧根','Original root'));fresh=copy(old);log(t('发布新根','Publish new root'));
 if(drop)fresh=null;else old=null;log(t('撤去一个根','Drop one root'));
 old=fresh=null;log(t('撤去最后一根','Drop last root'));return rows;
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
