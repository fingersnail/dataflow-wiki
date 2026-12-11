"use strict";
const form = document.querySelector("form");
const zh = document.documentElement.lang === "zh";
const t = (cn, en) => zh ? cn : en;
function simulate({young,miss,v}){
 let a=t('执行','Active'),b=a,r=0;const done=t('完成','Complete'),ret=t('已提交','Committed'),rows=[];
 const log=e=>rows.push([e,a,b,r]);log(t('分派 A、B','Dispatch A,B'));
 if(young){b=done;log('B → '+v);}
 a=done;log('A → 4');if(miss){b=t('撤销','Squashed');log(t('解析错误预测','Resolve misprediction'));}
 a=ret;r=4;log(t('A 提交并确认','Commit and acknowledge A'));
 if(!miss){if(!young){b=done;log('B → '+v);}b=ret;r=v;log(t('B 提交并确认','Commit and acknowledge B'));}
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
