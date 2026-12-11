(() => {
  if (!window.d3) return;
  const en = document.documentElement.lang === "en";
  const t = (zh, english) => en ? english : zh;
  const pick = selector => document.querySelector(selector);
  const modes = ["independent", "shared", "leak"];
  const codes = ["A+", "A−", "B+", "B−"];
  const names = [t("启动 A", "Start A"), t("完成 A", "Finish A"), t("启动 B", "Start B"), t("完成 B", "Finish B")];
  const phases = [t("就绪", "ready"), t("运行", "running"), t("完成", "done")];
  const places = ["A₀", "A₁", "A₂", "B₀", "B₁", "B₂", "F"];
  const key = marking => marking.join(",");
  const vector = marking => "(" + marking.join(", ") + ")";
  const points = [ [44,47], [236,47], [428,47], [44,167], [236,167], [428,167], [236,104] ];
  const transitions = [ [137,47], [335,47], [137,167], [335,167] ];
  const network = d3.select("#network");
  const space = d3.select("#space");
  let mode, pre, post, initial, states, paths, edges;
  let marking, trail, steps, selected, lastAction;

  function configure(rule, capacity = 2) {
    mode = rule;
    initial = [1,0,0,1,0,0];
    if (mode !== "independent") initial.push(capacity);
    pre = codes.map(() => initial.map(() => 0));
    post = codes.map(() => initial.map(() => 0));
    // Every firing moves a token along one job's ready → running → done line.
    for (const [action, place] of [0,1,3,4].entries()) {
      pre[action][place] = 1;
      post[action][place+1] = 1;
    }
    if (mode !== "independent") {
      pre[0][6] = 2;
      pre[2][6] = 1;
      post[1][6] = mode === "shared" ? 2 : 0;
      post[3][6] = 1;
    }
    enumerate();
    rewind();
  }
  function enabled(m, action) {
    return pre[action].every((needed, place) => m[place] >= needed);
  }
  function next(m, action) {
    return m.map((count, place) => count - pre[action][place] + post[action][place]);
  }
  function enumerate() {
    states = [initial];
    paths = new Map([[key(initial), []]]);
    edges = [];
    for (let i = 0; i < states.length; i++) {
      const m = states[i];
      for (let a=0; a<codes.length; a++) {
        if (!enabled(m, a)) continue;
        const successor = next(m, a);
        edges.push({from:m, to:successor, action:a});
        if (!paths.has(key(successor))) {
          paths.set(key(successor), [...paths.get(key(m)), a]);
          states.push(successor);
        }
      }
    }
  }
  function rewind() {
    marking = initial;
    trail = [initial];
    steps = [];
    lastAction = null;
    selected = null;
  }
  function advance(action) {
    marking = next(marking, action);
    trail.push(marking);
    steps.push(action);
    lastAction = action;
  }
  function attempt(action) {
    selected = null;
    if (!enabled(marking,action)) {
      const missing = pre[action].flatMap((need,i) => {
        if (marking[i]>=need) return [];
        return [t(places[i]+" 需 "+need+" 枚，现有 "+marking[i]+" 枚", places[i]+" requires "+need+" and holds "+marking[i])];
      });
      render(t("不能"+names[action]+"。","Cannot "+names[action].toLowerCase()+". ")+missing.join(t("；","; "))+t("。标识未变。",". The marking stays the same."));
      return;
    }
    advance(action);
    render();
    animateFiring(action);
  }
  function describe() {
    const ready = codes.filter((_,a) => enabled(marking,a)).join(", ");
    if (ready) return t("此时可触发 ","Enabled now: ")+ready+t("。试按浅色按钮可检查还缺什么。",". Try a pale button to inspect a missing input.");
    if (marking[2] && marking[5]) return t("两项作业均已完成。","Both jobs are complete.")+
      (mode === "leak" ? t("两枚许可尚未归还。"," Two permits have been lost.") : "");
    if (marking[0]) return t("死锁：A 仍就绪，启动需两枚许可，池中仅余一枚。","Deadlock: A is ready but needs two permits. Only one is available.");
    return t("死锁：B 仍就绪，F 没有许可。网中已无可触发变迁。","Deadlock: B is ready, but F has no permits. No transition can fire.");
  }

  function svg(parent, tag, attrs = {}, text) {
    const el = parent.append(tag);
    for (const [name,value] of Object.entries(attrs)) el.attr(name,value);
    if (text !== undefined) el.text(text);
    return el;
  }
  function marker(defs, id, fill) {
    svg(svg(defs,"marker",{id,viewBox:"0 0 8 8",refX:7,refY:4,markerWidth:6,markerHeight:6,orient:"auto"}),"path",{d:"M0,0 L8,4 0,8 z",fill});
  }
  function mainArc(action, place, input) {
    const [x,y] = points[place];
    const [tx,ty] = transitions[action];
    if (place !== 6) return input ? `M${x+18},${y}H${tx-8}` : `M${tx+7},${ty}H${x-18}`;
    const sy = action < 2 ? -1 : 1;
    // Keep the shared pool in the center. Fan permit arcs into the lower/upper face of each bar.
    return input ? `M${x-17},${y+sy*5} Q${tx},${y+sy*6} ${tx},${ty-sy*19}` :
      `M${tx},${ty-sy*18} Q${tx},${y+sy*6} ${x+18},${y+sy*5}`;
  }
  function drawNet() {
    network.selectAll(":scope > :not(desc)").remove();
    const defs=svg(network,"defs");
    marker(defs,"petri-arrow","#737983");
    for (let a=0; a<codes.length; a++) {
      for (let p=0; p<initial.length; p++) {
        for (const input of [true,false]) {
          const weight = (input ? pre : post)[a][p];
          if (!weight) continue;
          const path=svg(network,"path",{d:mainArc(a,p,input),class:p===6?"arc permit":"arc","marker-end":"url(#petri-arrow)","data-arc":a,"data-input":input});
          if (weight>1) {
            const middle=path.node().getPointAtLength(path.node().getTotalLength()/2);
            svg(network,"text",{x:middle.x,y:middle.y-5,class:"arcWeight"},weight);
          }
        }
      }
    }
    marking.forEach((count,p)=>{
      const [x,y]=points[p];
      const name=p===6?t("F · 许可","F · permits"):(p<3?"A ":"B ")+phases[p%3];
      svg(network,"circle",{cx:x,cy:y,r:16,class:"place"});
      if (count===1) svg(network,"circle",{cx:x,cy:y,r:5,class:"token"});
      if (count===2) for (const delta of [-6,6]) svg(network,"circle",{cx:x+delta,cy:y,r:4.3,class:"token"});
      if (count===3) for (const [dx,dy] of [[-6,4],[6,4],[0,-6]]) svg(network,"circle",{cx:x+dx,cy:y+dy,r:4,class:"token"});
      svg(network,"text",{x,y:y+(p<3?-24:30),class:"netLabel"},name);
    });
    transitions.forEach(([x,y],a)=>{
      const g=svg(network,"g",{class:"trans"+(enabled(marking,a)?" enabled":"")});
      svg(g,"rect",{x:x-6,y:y-17,width:12,height:34});
      svg(g,"text",{x,y:y+(a<2?-24:30),"text-anchor":"middle"},codes[a]);
    });
    pick("#netDesc").textContent=places.slice(0,marking.length).map((name,i)=>name+"="+marking[i]).join(", ")+". "+describe();
  }
  function animateFiring(action) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Marking updates are atomic. The pulses illustrate the consumed and produced arc weights.
    network.selectAll('[data-arc="'+action+'"]').each(function(){
      const path=this, distance=path.getTotalLength(), input=path.dataset.input==="true";
      const dot=svg(network,"circle",{r:3.8,fill:"#305bb0",opacity:0});
      dot.transition().delay(input?0:240).duration(245).ease(d3.easeLinear)
        .attr("opacity",1).attrTween("transform",()=>progress=>{
          const pos=path.getPointAtLength(progress*distance);
          return `translate(${pos.x},${pos.y})`;
        }).remove();
    });
  }

  const ax = phase => 82 + 78 * phase;
  const by = phase => 46 + 47 * phase;
  function position(m) {
    return [m.slice(0,3).indexOf(1), m.slice(3,6).indexOf(1)];
  }
  function phasePair(i,j) {
    return t("A "+phases[i]+"、B "+phases[j], "A "+phases[i]+", B "+phases[j]);
  }
  function drawSpace() {
    space.selectAll(".drawing").remove();
    const group=svg(space,"g",{class:"drawing"});
    const defs=svg(group,"defs");
    marker(defs,"edge","#aab0bb");
    marker(defs,"taken","#305bb0");
    svg(group,"text",{x:4,y:17,class:"axis"},"B ↓   A →");
    phases.forEach((phase,i)=>{
      svg(group,"text",{x:ax(i),y:17,class:"axis","text-anchor":"middle"},phase);
      svg(group,"text",{x:54,y:by(i)+4,class:"axis","text-anchor":"end"},phase);
    });
    edges.forEach(edge=>{
      const [i,j]=position(edge.from), [u,v]=position(edge.to);
      const dx=Math.sign(u-i), dy=Math.sign(v-j);
      const taken=trail.some((m,index)=>index>0 && key(edge.from)===key(trail[index-1]) && key(edge.to)===key(m));
      svg(group,"line",{x1:ax(i)+dx*11,y1:by(j)+dy*11,x2:ax(u)-dx*12,y2:by(v)-dy*12,
        class:"spaceEdge"+(taken?" taken":""),"marker-end":taken?"url(#taken)":"url(#edge)"});
    });
    // Each phase pair identifies one full marking in these three small nets, even with the leak.
    for (let i=0;i<3;i++) for (let j=0;j<3;j++) {
      const cell=states.find(m=>{const [a,b]=position(m);return a===i && b===j;});
      const current=cell && key(cell)===key(marking);
      const visited=cell && trail.some(m=>key(cell)===key(m));
      const x=ax(i),y=by(j), tag=i+"-"+j;
      const name=phasePair(i,j)+t("。","; ")+(cell?t("可达","reachable"):t("不可达","unreachable"));
      const node=svg(group,"g",{"data-cell":tag,role:"button",tabindex:0,"aria-label":name,"aria-pressed":selected===tag});
      svg(node,"title",{},name);
      svg(node,"rect",{class:"hit",x:x-21,y:y-19,width:42,height:38,rx:9,fill:"transparent"});
      if (cell) {
        svg(node,"circle",{cx:x,cy:y,r:9,class:"state"+(visited?" visited":"")+(current?" current":"")});
        if (current) svg(node,"circle",{cx:x,cy:y,r:3,fill:"#20375c"});
      } else svg(node,"path",{d:`M${x-5},${y-5}l10,10m0,-10l-10,10`,class:"hole",fill:"none"});
      const probe=()=>{
        selected=tag;
        space.selectAll("[data-cell]").attr("aria-pressed",function(){return this.dataset.cell===tag;});
        const route=cell && paths.get(key(cell));
        const label=phasePair(i,j);
        let reason;
        if (route) reason=route.length ? t("从起点的最短路径 ","A shortest path from the start: ")+route.map(a=>codes[a]).join(" → "):t("这就是起点。","This is the initial marking.");
        else if (initial[6]===1) reason=t("A 启动需要两枚许可。即使 B 尚未启动，池中也只有一枚，无法到达 A 运行或完成的标识。","A needs two permits even to start. With a pool of one, no marking in which A is running or done can be reached.");
        else if (i===1 && j===1) reason=t("同在运行需要三枚许可，初始只有两枚。","Running both jobs would require three permits; the pool starts with two.");
        else reason=t("A 完成之后没有把许可还回去，B 无法再启动。","After A finishes it never returns its permits, so B cannot then start.");
        pick("#probeText").textContent=label+t("。",". ")+reason;
        const load=pick("#loadPath");
        load.hidden=!route;
        load.onclick=()=>{
          rewind();
          for (const action of route) advance(action);
          render();
          const focus=space.node().querySelector('[data-cell="'+tag+'"]');
          focus.focus({preventScroll:true});
        };
      };
      node.on("click",probe).on("keydown",event=>{
        if (event.key==="Enter" || event.key===" ") {event.preventDefault();probe();}
      });
    }
    pick("#reachDesc").textContent=t("横轴是 A 的阶段，纵轴是 B 的阶段。选择格子检查能否到达。","Columns show A’s phase; rows show B’s phase. Choose a cell to inspect its reachability.");
    pick("#count").textContent=states.length+"/9";
    pick("#probeText").textContent="";
    pick("#loadPath").hidden=true;
  }
  function render(message) {
    for (const link of document.querySelectorAll("[data-mode]")) {
      if (link.dataset.mode===mode) link.setAttribute("aria-current","true");
      else link.removeAttribute("aria-current");
    }
    const prompts={
      independent:t("先启动 A，再试着启动 B。交换启动次序后，两项作业能否到达同一个标识？","Start A, then try starting B. If you swap the first two firings, can you reach the same marking?"),
      shared:t("A 启动需两枚许可，B 需一枚，完成时归还。试改许可总数：至少给几枚，两项才能同时运行？","A takes two permits, B takes one, and each returns them on completion. Vary the pool size. What is the minimum that lets both jobs run?"),
      leak:t("移除 A− 归还许可的输出弧。先跑完 A，然后复位、先跑完 B。两次执行能否都完成？","Remove A−’s permit-return arc. Finish A first; then reset and finish B first. Can both runs complete?")
    };
    pick("#prompt").textContent=prompts[mode];
    pick("#budget").hidden=mode!=="shared";
    pick("#capacity").value=String(initial[6] || 2);
    drawNet();
    drawSpace();
    const buttons=document.querySelectorAll(".actions button");
    buttons.forEach((button,a)=>{
      const canFire=enabled(marking,a);
      button.dataset.enabled=canFire?"yes":"no";
      button.classList.toggle("on",lastAction===a);
      button.querySelector("small").textContent=canFire?t("可触发","enabled"):t("缺少输入","missing input");
    });
    pick("#notice").textContent=message || describe();
    pick("#trace").textContent=steps.length ? steps.map(a=>codes[a]).join(" → "):t("起点","Start");
    pick("#undo").disabled=steps.length===0;
    pick("#reset").disabled=steps.length===0;
    const order=places.slice(0,marking.length).join(", ");
    pick("#equation").textContent=lastAction===null ? "M₀ ["+order+"] = "+vector(initial):
      t("库所顺序 ","Place order ")+order+". "+codes[lastAction]+" · M′ = M − Pre + Post = "+vector(trail.at(-2))+" − "+vector(pre[lastAction])+" + "+vector(post[lastAction])+" = "+vector(marking);
    const conserved=t("每行的标记和 A₀+A₁+A₂、B₀+B₁+B₂ 都是 1。","Each job has one token: A₀+A₁+A₂=1 and B₀+B₁+B₂=1.");
    let balance="";
    if (mode!=="independent") {
      const sum=marking[6]+2*marking[1]+marking[4];
      balance=" F + 2A₁ + B₁ = "+marking[6]+" + 2×"+marking[1]+" + "+marking[4]+" = "+sum+". ";
      balance+=sum===initial[6] ? t("全部许可都能在池中或运行作业上找到。","All permits are accounted for in the pool or on running jobs.") : t("有两枚许可已经丢失。","Two permits are missing.");
    }
    pick("#conservation").textContent=conserved+balance;
  }
  codes.forEach((code,a)=>{
    const button=document.createElement("button");
    button.type="button";
    button.id="fire-"+a;
    button.setAttribute("aria-label",names[a]);
    const caption=document.createElement("span"), state=document.createElement("small");
    caption.textContent=code+" "+names[a];
    button.append(caption,state);
    button.addEventListener("click",()=>attempt(a));
    pick(".actions").append(button);
  });
  pick("#undo").onclick=()=>{
    if (!steps.length) return;
    steps.pop();trail.pop();marking=trail.at(-1);
    lastAction=steps.length?steps.at(-1):null;
    selected=null;
    render();
  };
  pick("#reset").onclick=()=>{rewind();render();};
  pick("#capacity").onchange=event=>{
    configure("shared",Number(event.target.value));
    render(t("已用新的许可数回到起点。","Returned to the initial marking with the new pool size.")+" "+describe());
  };
  function fromHash() {
    const rule=location.hash.slice(1);
    configure(modes.includes(rule)?rule:"independent");
    render();
  }
  pick("#lab").hidden=false;
  pick("#fallback").hidden=true;
  addEventListener("hashchange",fromHash);
  fromHash();
})();
