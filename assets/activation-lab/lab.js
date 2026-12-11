const en = document.documentElement.lang === "en";
const t = (zh, english) => en ? english : zh;
const input = [[2,3],[7,11]];
const ids = ["A","B"];
let slots, sent, output, delivered;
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
  t("送入 ", "Send ") + ids[row] + "." + ["a","b"][col] + " = " + value, () => {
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
  const descriptions = [];
  slots.forEach((pair, row) => {
    const lane = document.querySelector("#lane-" + row);
    const full = pair.every(value => value !== null);
    const done = sent[row].every(Boolean) && pair.every(value => value === null);
    const missing = ["a", "b"].filter((_, i) => pair[i] === null).join(", ");
    const state = done ? t("已触发", "fired")
      : !full ? t("等 ", "needs ") + missing
      : output ? t("等空位", "slot full") : t("就绪", "ready");
    lane.querySelector(".wait").textContent = state;
    lane.classList.toggle("ready", full && !output);
    pair.forEach((value, col) => {
      const pocket = document.querySelector("#p-" + row + "-" + col);
      pocket.classList.toggle("occupied", value !== null);
      pocket.querySelector("text").textContent = value ?? "";
      sendButtons[row][col].disabled = sent[row][col];
    });
    descriptions.push(ids[row] + " (" + pair.map(v => v ?? "—").join(", ") + "), " + state);
    fire[row].disabled = !full || !!output;
  });
  const dock = document.querySelector(".dock");
  dock.classList.toggle("occupied", !!output);
  dock.querySelector("text").textContent = output ? ids[output.row] + "·" + output.value : "—";
  document.querySelector(".received").textContent = delivered.length ? delivered.at(-1).split(" = ")[1] : "";
  descriptions.push(t("输出", "Output") + ": " + (output ? ids[output.row] + " = " + output.value : t("空", "empty")));
  document.querySelector("#map-state").textContent = descriptions.join(". ");
  take.disabled = !output;
}
function reset() {
  slots=[[null,null],[null,null]];sent=[[false,false],[false,false]];output=null;delivered=[];
  trace.replaceChildren(); note.textContent=t("选择一枚令牌送入对应的输入槽。","Choose a token to place in its operand slot.");paint();
}
action(operations,t("复位","Reset"),reset);
document.querySelector("#model").hidden=false;
reset();
