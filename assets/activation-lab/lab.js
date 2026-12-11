const en = document.documentElement.lang === "en";
const t = (zh, english) => en ? english : zh;
const input = [[2,3],[7,11]];
const ids = ["A","B"];
let slots, sent, output, delivered;
const board = document.querySelector(".contexts");
const tokens = document.querySelector("#tokens");
const operations = document.querySelector("#operations");
const trace = document.querySelector(".trace");
const note = document.querySelector(".note");
function action(parent, label, run) {
  const control = document.createElement("button");
  control.type = "button";
  control.textContent = label;
  control.onclick = run;
  parent.append(control);
  return control;
}
function log(message) {
  const line = document.createElement("li");
  line.textContent = message;
  trace.append(line);
  note.textContent = message;
}
const sendButtons = input.map((pair, row) => pair.map((value, col) => action(tokens,
  ids[row] + " · " + ["a","b"][col] + " = " + value, () => {
    slots[row][col] = value;
    sent[row][col] = true;
    log(t("送入","Delivered") + " " + ids[row] + "." + ["a","b"][col] + " = " + value);
    paint();
  })));
const fire = input.map((_, row) => action(operations, t("触发 ","Fire ") + ids[row], () => {
  const [a,b] = slots[row];
  if (a === null || b === null || output) return;
  output = {row,value:a+b}; slots[row]=[null,null];
  log(ids[row] + " · " + a + " + " + b + " → " + output.value);
  paint();
}));
const take = action(operations,t("取走输出","Drain output"),() => {
  if (!output) return;
  delivered.push(ids[output.row] + " = " + output.value);
  log(t("下游收到 ","Consumer received ") + delivered.at(-1));
  output=null; paint();
});
function paint() {
  board.replaceChildren();
  slots.forEach((pair,row) => {
    const full = pair.every(v => v !== null);
    const frame = document.createElement("div");
    frame.className = "context"; frame.dataset.ready = full && !output;
    const done = sent[row].every(Boolean) && pair.every(v => v === null);
    const missing = ["a","b"].filter((_,i) => pair[i] === null).join(", ");
    const state = done ? t("已触发","fired") : !full ? t("等待 ","waiting for ")+missing
      : output ? t("等输出空位","waiting for output space") : t("可以触发","enabled");
    frame.textContent = ids[row]+"　("+pair.map(v=>v ?? "—").join(", ")+") · "+state;
    board.append(frame);
    fire[row].disabled = !full || !!output;
    pair.forEach((_,col) => { sendButtons[row][col].disabled=sent[row][col]; });
  });
  const out=document.querySelector(".slot");
  out.dataset.full=!!output;
  out.textContent=t("输出槽","Output slot")+" · "+(output ? ids[output.row]+" = "+output.value : t("空","empty"));
  take.disabled=!output;
  document.querySelector(".results").textContent=t("下游已收到","Delivered downstream")+" · "+(delivered.join(", ") || "—");
}
function reset() {
  slots=[[null,null],[null,null]];sent=[[false,false],[false,false]];output=null;delivered=[];
  trace.replaceChildren(); note.textContent=t("选择一枚令牌送入对应的输入槽。","Choose a token to place in its operand slot.");paint();
}
action(operations,t("复位","Reset"),reset);
document.querySelector("#model").hidden=false;
reset();
