(() => {
  const en = document.documentElement.lang === "en";
  const text = (zh, english) => en ? english : zh;
  const offsets = {start:0, enabled:2.2, fired:4.9, refill:6.8, again:9, "slot-full":9, "slot-free":12.2, "slot-fired":14.6};
  const cycle = 17;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width:520px)");
  const P = [63,43], Q = [63,103], T = [160,73], R = [263,73], F = [160,156], C = [263,156];
  const models = Array.from(document.querySelectorAll("[data-model]"), section => ({
    slot:section.dataset.model === "one", layer:section.querySelector(".tokens"), caption:section.querySelector(".caption"), dots:Array.from(section.querySelectorAll(".tokens circle"))
  }));
  const move = (from,to,fraction) => from.map((v,i) => v + (to[i]-v)*Math.max(0, Math.min(1,fraction)));
  function display(model,time) {
    const {slot} = model;
    const dots = [];
    const dot = (where, free=false, second=false) => dots.push({where,free,second});
    const pair = () => { dot(P,false,true); dot(Q,false,true); };
    const consumePair = (progress) => {
      dot(move(P,T,progress),false,time>=7.4); dot(move(Q,T,progress),false,time>=7.4);
      if (slot) dot(move(F,T,progress),true);
    };
    let note;
    if (time < 3) {
      dot(P);
      if (time >= 1) dot(move([8,103],Q,(time-1)/.75));
      if (slot) dot(F,true);
      note = time<1.75 ? text("p 已有输入，合并操作还在等 q。","Input p is ready. The join is waiting for q.") :
        text("q 到达了。两枚标记都留在原处，直到合并操作发生。","Input q has arrived. Both tokens stay in place until the join fires.");
    } else if (time < 3.75) {
      consumePair((time-3)/.75);
      note = slot ? text("合并操作同时取用 p、q 和一个空位。","The join takes both inputs and the free slot.") :
        text("合并操作从 p、q 各取一枚标记。","The join takes one token from each input.");
    } else if (time < 5.6) {
      dot(move(T,R,(time-3.75)/.8));
      note = slot ? text("第一个结果进入 r，唯一的空位已经用掉。","The first result enters r. The only slot is now occupied.") :
        text("第一个结果进入 r。","The first result enters r.");
    } else if (time < 7.4) {
      dot(R);
      for (const input of [P,Q]) dot(move([8,input[1]],input,(time-5.6)/.8),false,true);
      note = text("第二对输入到达，r 中还有上一个结果。","A second pair arrives while r still holds the first result.");
    } else if (!slot) {
      dot(time < 8.15 ? R : move(R,[257,73],(time-8.15)/.75));
      if (time < 8.15) consumePair((time-7.4)/.75);
      else dot(move(T,[269,73],(time-8.15)/.75));
      note = text("合并操作继续进行。两个结果可以留在同一个 r 中。","The join goes ahead. Both results can stay in r.");
    } else if (time < 10.6) {
      pair(); dot(R);
      note = text("第二对输入停在 p、q。r 已满，合并操作拿不到空位。","The second pair waits in p and q. The output is full; the join needs a free slot.");
    } else if (time < 12.9) {
      pair();
      if (time < 11.35) dot(move(R,C,(time-10.6)/.75));
      else dot(move(C,F,(time-11.35)/.75),true);
      note = time < 12.1
        ? text("c 取走第一个结果，正把空位还给 f。第二对输入留在 p、q。", "The consumer takes the first result and sends the free slot back to f. The second pair stays in p and q.")
        : text("空位已回到 f。t 已使能，两枚输入标记留在 p、q 中，直到 t 触发。", "The free slot is back in f. Transition t is enabled. The input tokens stay in p and q until t fires.");
    } else {
      if (time < 13.65) consumePair((time-12.9)/.75);
      else dot(move(T,R,(time-13.65)/.8));
      note = text("有了空位，第二对输入终于能合并。第二个结果单独留在 r。","With a free slot, the second pair can finally join. Only the second result remains in r.");
    }
    dots.forEach(({where,free,second},i) => {
      if (!model.dots[i]) {
        model.dots[i] = document.createElementNS("http://www.w3.org/2000/svg","circle");
        model.dots[i].setAttribute("r","4.7");
        model.layer.append(model.dots[i]);
      }
      const node = model.dots[i];
      node.setAttribute("cx",where[0]); node.setAttribute("cy",where[1]);
      node.classList.toggle("free",free);
      node.classList.toggle("second",second);
    });
    while (model.dots.length > dots.length) model.dots.pop().remove();
    if (model.caption.textContent !== note) model.caption.textContent = note;
  }
  const svg = document.querySelector("[data-model=many] svg");
  function fit() { svg.setAttribute("viewBox",narrow.matches ? "0 0 330 134" : "0 0 330 185"); }
  let frame = 0, anchorTime = 0, anchorStamp = 0, visible = true;
  function sample(now) {
    const time = (anchorTime + (now-anchorStamp)/1000) % cycle;
    for (const model of models) display(model,time);
  }
  function loop(now) {
    sample(now);
    frame = requestAnimationFrame(loop);
  }
  function sync(restart=false) {
    cancelAnimationFrame(frame);
    const now = performance.now();
    if (restart) {
      const hash = location.hash.slice(1);
      anchorTime = offsets[hash] ?? (reduce.matches ? 9 : 0);
      anchorStamp = now;
    }
    document.body.classList.toggle("moving",!reduce.matches);
    if (restart) sample(now);
    if (!Object.hasOwn(offsets,location.hash.slice(1)) && !reduce.matches && visible && !document.hidden) frame = requestAnimationFrame(loop);
  }
  narrow.addEventListener("change",fit);
  reduce.addEventListener("change",()=>sync(true));
  addEventListener("hashchange",()=>sync(true));
  document.addEventListener("visibilitychange",()=>sync());
  if ("IntersectionObserver" in window) new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    sync();
  }).observe(document.querySelector(".comparison"));
  fit();
  sync(true);
})();
