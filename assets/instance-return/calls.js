(() => {
  const en = document.documentElement.lang === "en";
  const t = (zh, english) => en ? english : zh;
  const select = document.querySelector("select");
  const controls = document.getElementById("controls");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const checkpoints = controls.querySelectorAll("[data-time]");
  const play = document.getElementById("play");
  const calls = [
    {name: "A", left: 8, right: 6, y: 60},
    {name: "B", left: 11, right: 4, y: 160}
  ];

  function element(parent, name, attrs = {}, value = "") {
    const n = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.textContent = value;
    parent.append(n);
    return n;
  }

  function panel(id, separate) {
    const mount = document.getElementById(id);
    const note = mount.nextElementSibling;
    const svg = element(mount, "svg", {viewBox:"0 0 304 202", role:"img"});
    const marker = element(element(svg, "defs"), "marker", {
      id:"tip-" + id, viewBox:"0 0 8 8", refX:7, refY:4, markerWidth:6, markerHeight:6, orient:"auto"
    });
    element(marker, "path", {d:"M1 1 L7 4 L1 7", fill:"none", stroke:"#535d69", "stroke-width":1.2});
    const wires = element(svg, "g");
    const slots = element(svg, "g");
    const dots = element(svg, "g");
    const op = [204, 110];
    function wire([x, y], [endX, endY], radius) {
      const angle = Math.atan2(endY - y, endX - x);
      element(wires,"line", {
        x1:x, y1:y, x2:endX - radius*Math.cos(angle), y2:endY - radius*Math.sin(angle),
        class:"wire", "marker-end":"url(#tip-" + id + ")"
      });
    }
    function port(point, r) {
      element(slots, "circle", {cx:point[0], cy:point[1], r, class:"port"});
    }
    function token(call, value) {
      const dot = element(dots, "g", {class:call.name === "A" ? "dot" : "dot cool"});
      element(dot, "circle", {r:11.5});
      element(dot, "text", {y:4.5}, value);
      return dot;
    }
    element(slots, "text", {x:36,y:15}, t("调用","Call"));
    element(slots, "text", {x:124,y:15}, separate ? t("实例输入","Per call") : t("共用输入","Shared"));
    element(slots, "text", {x:275,y:15}, t("返回","Return"));
    port(op, 20);
    element(slots, "path", {d:"M194 110 H214",stroke:"#343d46","stroke-width":2.5});
    const tracks = calls.map(call => {
      const y = call.y;
      const dest = [278, y];
      element(slots, "text", {x:9,y:y+5,class:"letter"},call.name);
      wire(op, dest, 16);
      port(dest, 14);
      element(slots, "text", {x:278,y:y+32},call.name);
      const inputs = [call.left, call.right].map((value, i) => {
        const dy = i === 0 ? -20 : 20;
        const source = [37,y+dy];
        const slot = [124,(separate ? y : op[1])+dy];
        wire(source, slot, 16);
        port(source, 13);
        if (separate || call.name === "A") {
          port(slot, 14);
          wire(slot, op, 22);
          const labelY = separate ? slot[1] + (y < op[1] ? -8 : 16) : slot[1] + (i ? 14 : -5);
          element(slots, "text", {x:146,y:labelY}, i ? "R" : "L");
        }
        return {source, slot, dot:token(call, value)};
      });
      return {call, inputs, dest, result:token(call,call.left-call.right)};
    });

    function move(dot, from, to, progress) {
      const p = Math.min(1, Math.max(0, progress));
      const x = from[0] + p*(to[0]-from[0]);
      const y = from[1] + p*(to[1]-from[1]);
      dot.setAttribute("transform", "translate(" + x + " " + y + ")");
    }
    return time => {
      const bFirst = select.value === "B";
      const order = separate && bFirst ? ["B","A"] : ["A","B"];
      const firstFire = !separate && bFirst ? 6.5 : 3.4;
      const firstReturn = firstFire + 1.3;
      const secondFire = Math.max(6.5, firstReturn + 1.1);
      const secondReturn = secondFire + 1.3;
      for (const {call, inputs, dest, result} of tracks) {
        const first = call.name === order[0];
        const fire = first ? firstFire : secondFire;
        inputs.forEach(({source, slot, dot}, i) => {
          const arrival = i === 0 ? (call.name === "A" ? 0 : 1) : call.name === select.value ? 2 : 5.2;
          const admitted = !separate && call.name === "B" ? Math.max(firstReturn, arrival) : arrival;
          dot.style.display = time >= arrival && time < fire + .5 ? "" : "none";
          if (time < fire) move(dot, source, slot, (time - admitted) / .8);
          else move(dot, slot, op, (time - fire) / .5);
        });
        result.style.display = time >= fire + .5 ? "" : "none";
        move(result, op, dest, (time - fire - .5) / .8);
      }
      const returning = order[0] === "A" ? "A = 2" : "B = 7";
      const last = order[1] === "A" ? "A = 2" : "B = 7";
      let message;
      if (time >= secondReturn) message = returning + t(" 先返回，随后是 "," returns first, then ") + last + t("。",".");
      else if (time >= secondFire) message = t("正在计算 ","Computing ") + order[1] + t(" 的差值。","’s difference.");
      else if (time >= firstReturn) {
        if (!separate) message = t("A 收到 2，B 现在可以进入。","A receives 2. B can now enter.");
        else if (time >= 6) message = t("另一对输入也已到齐。","The other pair is ready.");
        else message = order[0] === "A" ? t("A 收到 2，B 的 11 还在等 4。","A gets 2. B still holds 11 for 4.") : t("B 收到 7，A 的 8 还在等 6。","B gets 7. A still holds 8 for 6.");
      } else if (time >= firstFire) message = t("先计算 ","Computing ") + order[0] + t(" 的差值。","’s difference first.");
      else if (time < 1) message = t("A 先送入左值 8。","A sends 8 to the left port.");
      else if (!separate && time < 6 && bFirst) message = t("A 在等 6。B 留在入口。","A waits for 6. B stays at the entrance.");
      else if (time < 2.8) message = separate ? t("两次调用各有一个左口。","Each call has its own left port.") : t("B 等 A 交还输入位置。","B waits for A to release the inputs.");
      else message = order[0] === "A" ? t("A 已配齐 8 和 6。","A has both 8 and 6.") : t("B 已配齐 11 和 4，A 保留 8。","B has 11 and 4. A keeps 8.");
      if (note.textContent !== message) {
        note.textContent = message;
        svg.setAttribute("aria-label", mount.previousElementSibling.textContent + ". " + message);
      }
    };
  }

  const panels = [panel("single", false), panel("separate", true)];
  let frame, start, pinned;
  function paint(time) {
    for (const render of panels) render(time);
  }
  function tick(now) {
    start ??= now;
    paint(((now - start) / 1000) % 12);
    frame = requestAnimationFrame(tick);
  }
  function show(time) {
    cancelAnimationFrame(frame);
    pinned = time;
    for (const button of checkpoints) button.setAttribute("aria-pressed", Number(button.dataset.time) === time);
    start = null;
    if (time == null) frame = requestAnimationFrame(tick);
    else paint(time);
  }
  function reset() {
    show(reduced.matches ? 5 : null);
  }
  controls.hidden = false;
  for (const button of checkpoints) button.onclick = () => show(Number(button.dataset.time));
  play.onclick = () => show(null);
  select.onchange = () => show(pinned ?? 5);
  reduced.addEventListener("change", reset);
  reset();
})();
