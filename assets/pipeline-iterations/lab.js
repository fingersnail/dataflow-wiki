"use strict";
const en = document.documentElement.lang === "en";
const t = (zh, english) => en ? english : zh;
const byId = id => document.getElementById(id);
const chart = byId("schedule");
const form = document.querySelector("form");
const colors = ["#d5e4f6","#f6dcbb","#dce8ce","#e9dcf2","#f3d6d3"];
let schedule = [], cycle = 0;

function plan(count, sameCycle) {
  let next = 1, fm = null, mh = null;
  const rows = [];
  while (next <= count || fm || mh) {
    const h = mh;
    const m = fm && (!mh || sameCycle) ? fm : null;
    const f = next <= count && (!fm || (sameCycle && m)) ? {group:next, value:next++} : null;
    if (h) mh = null;
    if (m) { mh = {group:m.group, value:2*m.value}; fm = null; }
    if (f) fm = {group:f.group, value:f.value+1};
    rows.push({stages:[f,m,h], fm, mh, delivery:h ? h.value-1 : null});
  }
  return rows;
}

function shape(tag, attributes, text) {
  const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key,value] of Object.entries(attributes)) n.setAttribute(key,value);
  if (text !== undefined) n.textContent = text;
  chart.append(n);
  return n;
}

function renderChart() {
  const start = 57, step = 49, width = start+step*schedule.length+3;
  chart.replaceChildren();
  chart.setAttribute("viewBox", `0 0 ${width} 174`);
  chart.setAttribute("preserveAspectRatio", "xMinYMid meet");
  chart.style.minWidth = (48 + 34*schedule.length) + "px";
  const deliveries = schedule.flatMap((row,i) => row.delivery === null ? [] : [`${i+1}τ → ${row.delivery}`]);
  chart.setAttribute("aria-label", t("每列是一拍。各组依次通过 F、M、H。交付时刻与结果：","Each column is a cycle. Each group passes through F, M and H. Delivery times and results: ") + deliveries.join(", "));
  if (cycle) shape("rect",{class:"cursor",x:start+(cycle-1)*step,y:1,width:step,height:170,rx:4});
  shape("text",{x:2,y:16,class:"stage"},t("拍末","End"));
  for (const [lane,name] of ["F · +1","M · ×2","H · −1"].entries()) {
    const y = 24+46*lane;
    shape("line",{class:"baseline",x1:start,x2:width-3,y1:y+19,y2:y+19});
    shape("text",{x:2,y:y+23,class:"stage"},name);
  }
  schedule.forEach((row,i) => {
    const x=start+i*step;
    shape("text",{x:x+step/2,y:16,class:"ruler"},(i+1)+"τ");
    row.stages.forEach((item,lane) => {
      if (!item) return;
      const y=24+46*lane, result=[item.value+1,item.value*2,item.value-1][lane];
      shape("rect",{x:x+2,y,width:step-4,height:38,rx:5,fill:colors[(item.group-1)%colors.length]});
      shape("text",{x:x+step/2,y:y+15,class:"group"},"I"+item.group);
      shape("text",{x:x+step/2,y:y+30,class:"operation"},item.value+"→"+result);
    });
  });
}

function update() {
  renderChart();
  const row = schedule[cycle-1];
  const slot = item => item ? `I${item.group} (${item.value})` : t("空","empty");
  byId("cycle").textContent = t("拍末 ","Cycle end ") + cycle + "τ / " + schedule.length + "τ";
  byId("slots").textContent = `F → M: ${slot(row?.fm)}　 M → H: ${slot(row?.mh)}`;
  const delivered = schedule.slice(0,cycle).filter(r => r.delivery !== null).map(r=>r.delivery);
  byId("status").textContent = delivered.length ? t("已交付　","Delivered　") + delivered.join(", ") :
    cycle ? t("还没有结果到达输出端。","No result has reached the output yet.") :
      t("每列是一拍。同一输入组沿 F、M、H 三行向右移动，格中的两个数是该级的输入和输出。","Each column is one cycle. Follow a group across F, M and H. Each cell shows its input and output.");
  byId("tick").disabled = cycle === schedule.length;
  byId("reset").disabled = cycle === 0;
  if (cycle) {
    const viewport=chart.parentElement, cursor=chart.querySelector(".cursor").getBoundingClientRect(), bounds=viewport.getBoundingClientRect();
    if (cursor.right>bounds.right) viewport.scrollLeft += cursor.right-bounds.right+6;
  }
}
function restart() {
  const count=byId("count");
  if (!count.reportValidity()) return;
  schedule=plan(count.valueAsNumber,form.elements.reuse.value==="same");
  cycle=0;
  chart.parentElement.scrollLeft=0;
  update();
}
form.addEventListener("submit",event=>event.preventDefault());
form.addEventListener("change",restart);
byId("reset").addEventListener("click",restart);
byId("tick").addEventListener("click",()=>{
  if (!byId("count").reportValidity() || cycle>=schedule.length) return;
  cycle++;
  update();
});
byId("controls").hidden=false;
restart();
