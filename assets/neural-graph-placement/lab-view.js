function drawLabFigure({b,c,partial,encoding,sent,reference,mapped}) {
  const L=LabPlot.name,g=new LabPlot(L("Inter-core encoding transfer function and its selected operating point","跨核编码的传输曲线与当前输入的工作点"),316);
  const xx=v=>23+(v+5)*20,yy=v=>145-(v+5)*13;
  g.arrow(xx(-5),yy(0),xx(3)+5,yy(0));g.arrow(xx(0),yy(-5),xx(0),yy(3)-5);
  g.text(28,17,L("Edge encoding","边上的编码"),{"text-anchor":"start"});
  g.text(172,yy(0)+15,"u");g.text(xx(0)-12,39,"e");
  const encode=v=>encoding==="relu"?Math.max(0,v):encoding==="sat"?Math.max(-2,Math.min(1,v)):v;
  const ticks=[-5,-2,0,1,3];
  g.path(ticks.map((u,i)=>(i?"L":"M")+xx(u)+" "+yy(encode(u))).join(""),"#5c7fa8",{"stroke-width":2.6});
  g.circle(xx(partial),yy(sent),5,"#eab571");g.text(92,153,"u="+partial+" → e="+sent);
  g.text(269,31,"Q · ReLU(e + c)");
  g.chip(7,212,81,38,"P · u",partial);g.arrow(90,231,130,231);g.chip(132,212,95,38,L("Encoded","边上编码"),sent);g.arrow(229,231,268,231);g.chip(270,212,94,38,"Q · e+c",sent+"+"+c);
  const scale=12;
  [reference,mapped].forEach((v,i)=>{
    const x=224+i*74,y=130-v*scale;
    g.rect(x,y,39,Math.max(1,v*scale),i?"#b8d1e9":"#e6d4b8");
    g.text(x+19,y-7,v);g.text(x+19,149,i?L("mapped","映射后"):L("reference","原图"),{"font-size":12});
  });
  g.line(210,131,353,131);g.text(185,185,"u = 2 − "+b+"     ·     ReLU("+sent+" + "+c+") = "+mapped);
  g.text(185,294,partial===sent?L("P → Q preserves u","P → Q 保持 u"):L("First change at P.TX: ","首处偏差在 P 发送端：")+partial+" → "+sent);
  if(partial!==sent && reference===mapped)g.text(185,312,L("Final ReLU hides the change","末端 ReLU 掩盖了边上的偏差"));

}

function drawEventWindow({b, c, partial, reference, pulses, elapsed, count, mapped}) {
  const L = LabPlot.name;
  const g = new LabPlot(L("Two link slots carry one sample", "一份样本使用两个编码时隙"), 311);
  const closed = elapsed === pulses.length;
  g.text(185, 18, L("One sample", "同一输入样本") + "  (1, " + b + ", " + c + ")     P: u = " + partial);
  g.text(78, 48, L("Signed link", "有符号边"), {"font-weight":700});
  g.text(257, 48, L("Event-count link", "计数事件边"), {"font-weight":700});
  g.chip(9, 62, 138, 44, "P.TX → Q.RX", "e = " + partial);
  g.chip(166, 62, 195, 44, L("P.TX · encode", "P 发送端编码"), "max(0, " + partial + ") = " + Math.max(0, partial));
  g.path("M172 129v-9h181v9", "#687a89");
  pulses.forEach((pulse, i) => {
    const observed = i < elapsed;
    const value = observed ? (pulse ? L("1 pulse", "1 脉冲") : L("silent", "静默")) : L("unobserved", "尚未观测");
    g.chip(169 + 96*i, 134, 90, 45, L("Slot ", "时隙 ") + (i+1), value, observed ? "#e6f1ee" : "white");
  });
  const status = closed ? L("window closed", "窗口已关闭") : L((2-elapsed) + (elapsed===1 ? " slot left" : " slots left"), "尚余 " + (2-elapsed) + " 槽");
  g.text(264, 202, L("Count ", "已数 ") + count + " · " + status);
  g.arrow(78, 108, 78, 254);
  if (closed) g.arrow(263, 209, 263, 254);
  else g.line(263, 209, 263, 228, "#8797a1", {"stroke-dasharray":"3 3"});
  g.text(282, 242, closed ? "e = " + count : L("Q waits for e", "Q 等 e"));
  g.chip(9, 259, 138, 45, "Q · ReLU(e + " + c + ")", "y = " + reference);
  g.chip(173, 259, 181, 45, "Q · ReLU(e + " + c + ")", "y = " + (closed ? mapped : "—"));
}

const form = document.querySelector("form");
const output = document.querySelector("output");
const advance = document.querySelector("#advance");
const L = LabPlot.name;
let elapsed = 0;

function renderEncoding() {
  const b = Number(form.elements.b.value);
  const c = Number(form.elements.c.value);
  const encoding = form.elements.edge.value;
  const partial = 2 - b;
  const reference = Math.max(0, partial + c);
  advance.hidden = encoding !== "events";
  if (encoding === "events") {
    // The teaching encoder emits at most one pulse per slot, earliest slot first.
    const pulses = [Number(partial >= 1), Number(partial >= 2)];
    const count = pulses.slice(0, elapsed).reduce((sum, pulse) => sum + pulse, 0);
    const mapped = elapsed === 2 ? Math.max(0, count + c) : null;
    drawEventWindow({b, c, partial, reference, pulses, elapsed, count, mapped});
    advance.textContent = [
      L("Observe slot 1", "观察第一槽"),
      L("Observe slot 2 and close the window", "观察第二槽并关闭窗口"),
      L("Replay this sample", "重演同一样本")
    ][elapsed];
    output.textContent = L("Signed y", "有符号输出 y") + " = " + reference + "\n" +
      L("Observed slots", "已观测时隙") + " = " + elapsed + "/2, " + L("count", "计数") + " = " + count +
      (mapped === null ? L(" · Q awaits window close", " · Q 等窗口关闭") : " · e = " + count + ", y = " + mapped);
    return;
  }
  const sent = encoding === "relu" ? Math.max(0, partial) :
    encoding === "sat" ? Math.max(-2, Math.min(1, partial)) : partial;
  const mapped = Math.max(0, sent + c);
  drawLabFigure({b,c,partial,encoding,sent,reference,mapped});
  output.textContent = "P: u = " + partial + "\nQ: e = " + sent + ", y = " + mapped +
    "\n" + L("Signed y", "有符号输出 y") + " = " + reference + "\n" + L("Output error", "末端误差") + " = " + (mapped-reference);
}

function startSample() {
  elapsed = 0;
  renderEncoding();
}
advance.addEventListener("click", () => {
  elapsed = (elapsed + 1) % 3;
  renderEncoding();
});
form.addEventListener("change", startSample);
form.addEventListener("reset", () => setTimeout(startSample, 0));
startSample();
