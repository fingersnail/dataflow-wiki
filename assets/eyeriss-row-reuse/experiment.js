const get = id => document.getElementById(id);
const t = (zh, en) => document.documentElement.lang === "en" ? en : zh;

function vector(id, max) {
  const items = get(id).value.trim().split(/[\s,，]+/);
  if (items.length > max || items.some(v => !/^[+-]?\d{1,4}$/.test(v))) {
    throw new Error(t("请按上面的长度范围输入最多四位的整数。", "Use integer entries of up to four digits within the length limits above."));
  }
  return items.map(Number);
}

function draw() {
  const result = get("result");
  result.replaceChildren();
  get("lab-figure").replaceChildren();
  get("inspect-window").disabled = true;
  get("inspect-index").textContent = "—";
  get("error").textContent = get("metrics").textContent = get("foot").textContent = "";
  try {
    const pixels = vector("pixels", 16);
    const weights = vector("weights", 8);
    const pad = Number(get("pad").value), stride = Number(get("stride").value);
    const table = document.createElement("table");
    const heading = table.createTHead().insertRow();
    for (const name of [t("输出位置","Output"),t("像素下标","Indices"),t("行驻留新收下标","New RS indices"),t("点积","Dot product")]) {
      const th = document.createElement("th");
      th.textContent = name;
      th.scope = "col";
      heading.append(th);
    }
    const body = table.createTBody();
    const rows = [];
    let previous = new Set();
    let windows = 0, rsReads = 0, osReads = 0;
    for (let start = -pad; start + weights.length <= pixels.length + pad; start += stride) {
      const indices = [], terms = [], fresh = [], current = new Set();
      let total = 0;
      for (let k = 0; k < weights.length; k++) {
        const idx = start + k;
        const valid = idx >= 0 && idx < pixels.length;
        const value = valid ? pixels[idx] : 0;
        if (valid) {
          current.add(idx);
          osReads++;
          if (!previous.has(idx)) { fresh.push(idx); rsReads++; }
        }
        indices.push(valid ? idx : t("补零","pad"));
        terms.push(value+"×"+weights[k]);
        total += value*weights[k];
      }
      const row = body.insertRow();
      const values = [String(windows),indices.join(", "),fresh.length ? fresh.join(", ") : "—",terms.join(" + ")+" = "+total];
      for (const value of values) row.insertCell().textContent = value;
      rows.push({start,fresh,total});
      windows++;
      previous = current;
    }
    get("metrics").textContent = windows ? t("完整窗口数 ","Complete windows ")+windows : t("没有完整窗口。","No complete window.");
    result.append(table);
    drawLabFigure({rows,weights,pixels});
    const pair = (a,b) => a+" / "+b;
    get("foot").textContent = t("按行驻留 / 输出驻留排列：权重交付 ","Row stationary / output stationary: weight deliveries ")+pair(windows ? weights.length : 0,windows*weights.length)+t("；真实像素交付 ",", real pixel deliveries ")+pair(rsReads,osReads)+t("；两种映射都写回 ",". Both write ")+windows+t(" 个结果。"," results.");
  } catch (err) {
    get("error").textContent = err.message;
  }
}
for (const id of ["pixels","weights","stride","pad","inspect-window"]) get(id).addEventListener("input",draw);
draw();
