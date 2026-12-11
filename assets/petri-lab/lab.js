(() => {
  if (!window.d3) return;
  const en = document.documentElement.lang === "en";
  const t = (zh, english) => en ? english : zh;
  const pick = selector => document.querySelector(selector);
  const modes = ["independent", "shared", "leak"];
  const actions = [0,1,2,3];
  const names = [t("开始任务 A", "Start task A"), t("结束任务 A", "Finish task A"), t("开始任务 B", "Start task B"), t("结束任务 B", "Finish task B")];
  const phases = [t("待开始", "ready"), t("运行中", "running"), t("已结束", "finished")];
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
    pre = actions.map(() => initial.map(() => 0));
    post = actions.map(() => initial.map(() => 0));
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
      for (let a=0; a<actions.length; a++) {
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
      render(reason(action));
      return;
    }
    advance(action);
    render();
    animateFiring(action);
  }
  function reason(action) {
    const job = action < 2 ? "A" : "B", phase = position(marking)[action < 2 ? 0 : 1];
    if (phase === 2) return t("任务 "+job+" 已经结束了。","Task "+job+" has already finished.");
    if (action % 2 && phase === 0) return t("任务 "+job+" 还没开始，先让它运行。","Task "+job+" has not started yet.");
    if (!(action % 2) && phase === 1) return t("任务 "+job+" 已经在运行。","Task "+job+" is already running.");
    if (job === "B" && marking[1] && marking[6] === 0)
      return t("两个空位都被 A 占用，B 还需要一个空位。","A occupies both slots. B needs one free slot.");
    if (job === "B" && mode === "leak" && marking[2])
      return t("A 结束后没有归还两个空位，B 无法开始。","A finished without returning its two slots. B cannot start.");
    const needed = job === "A" ? 2 : 1;
    return t("任务 "+job+" 需要 "+needed+" 个空位，现在只有 "+marking[6]+" 个。","Task "+job+" needs "+needed+" free slots. Available now: "+marking[6]+".");
  }
  function describe() {
    const [a,b] = position(marking);
    if (a === 2 && b === 2) return t("两个任务都已结束。","Both tasks have finished.") +
      (mode === "leak" ? t("A 占用的两个空位没有归还。"," The two slots taken by A were never returned.") : "");
    const status = t("A "+phases[a]+"，B "+phases[b]+"。","A is "+phases[a]+". B is "+phases[b]+".");
    if (mode === "independent") return status;
    if (!actions.some(action => enabled(marking,action)))
      return status+" "+t("死锁。","Deadlock. ")+reason(a === 0 ? 0 : 2);
    if (a === 1 && b === 0 && marking[6] === 0) return status+" "+reason(2);
    return status+" "+t("剩余空位 "+marking[6]+" 个。","Free slots: "+marking[6]+".");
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
    for (let a=0; a<actions.length; a++) {
      for (let p=0; p<initial.length; p++) {
        for (const input of [true,false]) {
          const weight = (input ? pre : post)[a][p];
          if (!weight) continue;
          const path=svg(network,"path",{d:mainArc(a,p,input),class:p===6?"arc permit":"arc","marker-end":"url(#petri-arrow)","data-arc":a,"data-input":input,"data-place":p,"data-weight":weight});
          if (weight>1) {
            const middle=path.node().getPointAtLength(path.node().getTotalLength()/2);
            svg(network,"text",{x:middle.x,y:middle.y-5,class:"arcWeight"},weight);
          }
        }
      }
    }
    marking.forEach((count,p)=>{
      const [x,y]=points[p];
      const name=p===6?t("空位 F","Free slots F"):(p<3?"A ":"B ")+phases[p%3];
      svg(network,"circle",{cx:x,cy:y,r:16,class:"place"});
      if (count===1) svg(network,"circle",{cx:x,cy:y,r:5,class:"token "+(p===6?"free":p<3?"job-a":"job-b")});
      if (count===2) for (const delta of [-6,6]) svg(network,"circle",{cx:x+delta,cy:y,r:4.3,class:"token "+(p===6?"free":p<3?"job-a":"job-b")});
      if (count===3) for (const [dx,dy] of [[-6,4],[6,4],[0,-6]]) svg(network,"circle",{cx:x+dx,cy:y+dy,r:4,class:"token "+(p===6?"free":p<3?"job-a":"job-b")});
      svg(network,"text",{x,y:y+(p<3?-24:30),class:"netLabel"},name);
    });
    transitions.forEach(([x,y],a)=>{
      const g=svg(network,"g",{class:"trans"+(enabled(marking,a)?" enabled":"")});
      svg(g,"rect",{x:x-6,y:y-17,width:12,height:34});
      svg(g,"text",{x,y:y+(a<2?-24:30),"text-anchor":"middle"},names[a]);
    });
    pick("#netDesc").textContent=places.slice(0,marking.length).map((name,i)=>name+"="+marking[i]).join(", ")+". "+describe();
  }
  function animateFiring(action) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Marking updates are atomic. The pulses illustrate the consumed and produced arc weights.
    network.selectAll('[data-arc="'+action+'"]').each(function(){
      const path=this, distance=path.getTotalLength(), input=path.dataset.input==="true";
      const place=Number(path.dataset.place), weight=Number(path.dataset.weight);
      for (let i=0; i<weight; i++) {
        const dot=svg(network,"circle",{r:4,class:"token "+(place===6?"free":place<3?"job-a":"job-b"),opacity:0});
        dot.transition().delay((input?0:370)+i*65).duration(335).ease(d3.easeLinear)
          .attr("opacity",1).attrTween("transform",()=>progress=>{
            const pos=path.getPointAtLength(progress*distance);
            return `translate(${pos.x},${pos.y})`;
          }).remove();
      }

    });
  }

  const ax = phase => 86 + 77 * phase;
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
    svg(group,"text",{x:4,y:17,class:"axis"},"B ↓ / A →");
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
        if (route) reason=route.length ? t("从起点的最短路径 ","A shortest path from the start: ")+route.map(a=>names[a]).join(" → "):t("这就是起点。","This is the initial marking.");
        else if (initial[6]===1) reason=t("任务 A 需要两个空位。只有一个空位时，A 根本无法开始。","Task A needs two slots. With only one, it can never start.");
        else if (i===1 && j===1) reason=t("要让两个任务同时运行，需要三个空位。这里只给了两个。","Running both tasks takes three slots. There are only two.");
        else reason=t("先结束 A 会丢掉两个空位，B 就无法再开始。","Finishing A first loses both slots, so B cannot start afterwards.");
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
      independent:t("先开始任务 A，再开始 B。退回起点，交换两者的顺序，看右图的两条路能否走到同一个点。","Start A, then B. Reset and reverse the order. Do the two paths on the map reach the same point?"),
      shared:t("A 运行时占两个空位，B 占一个。任务结束就归还空位。给它们几个空位才能同时运行？","A occupies two slots while running; B occupies one. Each returns its slots when it finishes. How many slots let both run at once?"),
      leak:t("A 结束后忘了归还两个空位。先让 A 开始并结束；再从头试一次，让 B 先完成。哪一次两个任务都能完成？","A forgets to return its two slots. Start and finish A first, then reset and try finishing B first. Which order lets both finish?")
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
      button.title=canFire ? names[a] : reason(a);
    });
    pick("#notice").textContent=message || describe();
    pick("#trace").textContent=steps.length ? steps.map(a=>names[a]).join(" → "):t("还没有操作","No actions yet");
    pick("#undo").disabled=steps.length===0;
    pick("#reset").disabled=steps.length===0;
    const order=places.slice(0,marking.length).map((name,i)=>name+" "+(i===6?t("空位","free slots"):phases[i%3])).join(", ");
    pick("#equation").textContent=lastAction===null ? "M₀ ["+order+"] = "+vector(initial):
      t("库所顺序 ","Place order ")+order+". "+names[lastAction]+" · M′ = M − Pre + Post = "+vector(trail.at(-2))+" − "+vector(pre[lastAction])+" + "+vector(post[lastAction])+" = "+vector(marking);
    const conserved=t("每行的标记和 A₀+A₁+A₂、B₀+B₁+B₂ 都是 1。","Each job has one token: A₀+A₁+A₂=1 and B₀+B₁+B₂=1.");
    let balance="";
    if (mode!=="independent") {
      const sum=marking[6]+2*marking[1]+marking[4];
      balance=" F + 2A₁ + B₁ = "+marking[6]+" + 2×"+marking[1]+" + "+marking[4]+" = "+sum+". ";
      balance+=sum===initial[6] ? t("每个空位要么可用，要么被运行中的任务占用。","Each slot is either free or occupied by a running task.") : t("有两个空位已经丢失。","Two slots are missing.");
    }
    pick("#conservation").textContent=conserved+balance;
  }
  actions.forEach(a=>{
    const button=document.createElement("button");
    button.type="button";
    button.id="fire-"+a;
    button.setAttribute("aria-label",names[a]);
    button.textContent=names[a];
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
    render(t("已用新的空位数回到起点。","Reset with the new number of slots.")+" "+describe());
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
