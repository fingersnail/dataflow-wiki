const get = id => document.getElementById(id);
const t = (zh, en) => document.documentElement.lang === "en" ? en : zh;

function matrix(id) {
  const rows = get(id).value.trim().split(/[;；\n]/).map(row => row.trim().split(/[\s,，]+/));
  if (rows.some(row => row.length !== rows[0].length || row.some(v => !/^[+-]?\d{1,4}$/.test(v)))) {
    throw new Error(t("各行须等长，每个元素须为最多四位的整数。", "Use rectangular rows of integers with up to four digits."));
  }
  return rows.map(row => row.map(Number));
}

function draw() {
  const result = get("result");
  result.replaceChildren();
  get("lab-figure").replaceChildren();
  get("error").textContent = "";
  get("metrics").textContent = "";
  get("foot").textContent = "";
  try {
    const A = matrix("a");
    const B = matrix("b");
    const R = A.length, K = A[0].length, S = B[0].length;
    if (K !== B.length || K > 8 || R > 4 || S > 4) {
      throw new Error(t("A 的列数须等于 B 的行数。请检查矩阵是否超过上面的尺寸。", "A’s column count must equal B’s row count. Check the size limits above."));
    }
    const held = get("timing").value === "hold";
    const gap = get("timing").value !== "normal";
    const cut = Math.floor(K / 2);
    const end = K + R + S - 2 + Number(gap);
    const slider = get("beat");
    slider.max = end;
    const beat = Number(slider.value);
    get("prev").disabled = beat === 0;
    get("next").disabled = beat === end;
    const table = document.createElement("table");
    const header = table.createTHead().insertRow();
    header.insertCell().textContent = "PE";
    for (let j = 0; j < S; j++) {
      const col = document.createElement("th");
      col.scope = "col";
      col.textContent = "j = " + j;
      header.append(col);
    }
    const body = table.createTBody();
    const grid = [];
    let active = 0;
    let macs = 0;
    for (let i = 0; i < R; i++) {
      const cells = [];
      grid.push(cells);
      const row = body.insertRow();
      const h = document.createElement("th");
      h.scope = "row";
      h.textContent = "i = " + i;
      row.append(h);
      for (let j = 0; j < S; j++) {
        const cell = row.insertCell();
        let action = t("空拍", "Bubble");
        const stalled = gap && beat === 1+i+j+cut;
        const nominalK = beat - 1 - i - j;
        const arrivingK = nominalK - Number(!held && gap && nominalK >= cut);
        const bArrives = (held || !stalled) && arrivingK >= 0 && arrivingK < K;
        const sample = {
          active:false, a:null, b:null, sum:0, k:null,
          arrivingB:bArrives ? B[arrivingK][j] : null,
          arrivingK:bArrives ? arrivingK : null, fromPort:false, stalled
        };
        if (stalled) {
          action = held
            ? t("已收 ", "Received ") + `B[${cut},${j}]=${sample.arrivingB}` +
              t("，等 ", ", waiting for ") + `A[${i},${cut}]`
            : t("A、B 均未到达", "Neither A nor B has arrived");
        }
        let sum = 0;
        for (let k = 0; k < K; k++) {
          const arrive = 1 + i + j + k + Number(gap && k >= cut);
          if (arrive > beat) break;
          sum += A[i][k] * B[k][j];
          macs++;
          if (arrive === beat) {
            sample.active=true; sample.k=k;
            sample.a=A[i][k]; sample.b=B[k][j];
            sample.fromPort = held && k >= cut;
            active++;
            cell.className = "active";
            action = 'k='+k+' · '+A[i][k]+' × '+B[k][j];
            if (sample.fromPort) {
              action += t(' · B 取自上一拍的端口暂存', ' · B from the port on the previous beat');
            }
          }
        }
        const detail = document.createElement("div");
        detail.className = "detail";
        detail.textContent = action;
        const value = document.createElement("strong");
        value.textContent = 'Σ '+sum;
        cell.append(detail, value);
        sample.sum=sum;
        cells.push(sample);
      }
    }
    result.append(table);
    drawLabFigure({grid,beat,held,cut});
    get("metrics").textContent = t("拍 ","Beat ")+beat+" / "+end+" · "+t("本拍有效格 ","Active cells ")+active+" / "+R*S;
    get("foot").textContent = t("已完成乘加 ","Completed MACs ")+macs+" / "+R*S*K+" · "+t("单块总占用率 ","Tile utilization ")+R*S*K+" / "+R*S*end+
      (held ? t(" · A 延迟，B 在端口等待同 k。"," · B waits for A with the same k.") : gap ? t(" · 从 k="," · Delay from k=")+cut+t(" 起两边一起延迟。"," on both inputs.") : "");
  } catch (err) {
    get("error").textContent = err.message;
    get("prev").disabled = get("next").disabled = true;
  }
}

for (const id of ["a","b","beat","timing"]) get(id).addEventListener("input", draw);
get("prev").addEventListener("click", () => { get("beat").stepDown(); draw(); });
get("next").addEventListener("click", () => { get("beat").stepUp(); draw(); });
draw();
