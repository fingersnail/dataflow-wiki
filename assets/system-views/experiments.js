(() => {
  const {tr:t,tokens,empty} = window.systemArt;
  const diagrams={};
  function filled(values,n){return Array.from({length:n},(_,i)=>values[i]??"∅");}

  diagrams["instruction-packet-fanout"]=(g,r,s)=>{
    g.path([[96,106],[130,106],[130,60],[163,60]],r[0]==="M.L");
    g.path([[130,106],[130,152],[163,152]],r[0]==="S.R");
    g.node(12,82,84,"IDENT",s.v);
    g.node(164,36,105,"M.L",r[2]);
    g.node(164,128,105,"S.R",r[3]);
    g.path([[270,60],[319,60]],r[4]==="M");
    g.node(323,36,103,t("请求执行","Issue request"),r[4],"done");
    g.text(13,15,t("在途数据包","Packets in flight")+": "+r[1],"note",418);
  };

  diagrams["ttda-wait-match"]=(g,r,s,step,rows)=>{
    const snapshots=Array(s.buckets).fill("∅");
    for (const row of rows.slice(0,step+1)) snapshots[row[1]]=row[2];
    const idx=Number(r[1]);
    g.node(12,55,108,t("带标记令牌","Tagged input"),r[0]);
    g.path([[120,80],[141,80],[141,39+idx*34],[163,39+idx*34]],true);
    g.text(165,14,t("散列桶 · 比较完整标记","Buckets · compare full tags"),"name",235);
    snapshots.forEach((value,i)=>{
      g.box(165,23+i*34,180,30,i===idx?"active":"dim");
      g.text(172,43+i*34,"#"+i+"   "+value,"value",166);
    });
    const y=39+idx*34;
    g.path([[345,y],[366,y],[366,65],[382,65]]);
    g.text(382,69,"ALU","name",52);
    const lower=Math.max(130,36+s.buckets*34);
    g.slots(12,lower,408,t("结果令牌","Result tokens"),tokens(r[4]),"done");
  };

  diagrams["manchester-token-ring"]=(g,r,s)=>{
    g.node(12,15,113,t("入队令牌","Input token"),r[0]);
    g.path([[125,39],[153,39]]);
    g.node(155,15,122,t("匹配单元","Matcher"),"EW");
    g.path([[215,64],[215,84],[112,84],[112,102]]);
    g.path([[215,84],[315,84],[315,102]]);
    g.stack(16,105,191,t("快速区","Fast store")+" · "+s.limit,filled(tokens(r[1]),s.limit));
    g.stack(230,105,188,t("溢出区","Overflow"),tokens(r[2]));
    g.path([[277,39],[309,39]],!empty(r[4]));
    g.node(311,15,115,t("乘积","Products"),r[4],empty(r[4])?"dim":"done");
  };

  diagrams["monsoon-frames"]=(g,r,s)=>{
    const entries=tokens(r[1],/\s*·\s*/);
    const allocated=Number(r[4]);
    g.node(13,18,113,"IP · FP",r[0]);
    g.path([[126,42],[151,42]]);
    g.node(154,18,130,t("槽地址","Slot address"),"FP + 3");
    g.path([[219,66],[219,82],[92,82],[92,95]]);
    g.slots(12,98,418,t("本地帧存储","Local frame store")+" · "+allocated,entries.map(x=>x.replace(" → "," : ")));
    g.slots(12,160,418,t("结果令牌","Result tokens"),tokens(r[3]),"done");
  };

  diagrams["em4-strong-arcs"]=(g,r,s,step,rows,tabular)=>{
    const ix=tabular?step:step-1;
    const width=410/s.ops;
    g.text(12,15,t("框内通过寄存器传值，跨框发送包","Register edges inside each block; packets between blocks"),"note",412);
    for(let i=0;i<s.ops;i+=s.size){
      const span=Math.min(s.size,s.ops-i);
      g.box(12+i*width,33,span*width-6,70,i<=ix&&ix<i+span?"active":"dim");
      g.text(16+i*width,48,"B"+(1+i/s.size),"name",span*width-13);
      if(i+span<s.ops) g.path([[12+(i+span)*width-11,70],[12+(i+span)*width+2,70]],ix===i+span-1);
    }
    for(let i=0;i<s.ops;i++){
      const x=14+i*width;
      g.box(x+2,58,width-14,31,i===ix?"held":i<ix?"done":"box");
      g.text(x+8,79,i%2?"×2":"+1","value",width-25);
    }
    const value=r[1], dest=tabular?r[3]:r[2];
    g.node(14,124,148,t("当前值","Current value"),value);
    g.path([[163,148],[205,148]],true);
    g.node(207,124,221,t("去向","Destination"),dest);
  };

  diagrams["earth-sync-slot"]=(g,r,s,step,rows,tabular)=>{
    const vals=tabular?Array.from({length:s.count},(_,i)=>2*(i+1)):tokens(r[1]);
    const count=tabular?r[1]:r[2], q=tabular?r[2]:r[3], eu=tabular?r[3]:r[0], result=r[4];
    g.slots(12,10,419,t("帧 Q · 已写入的值","Frame Q · values written"),filled(vals,s.count));
    g.path([[75,61],[75,78]]);
    g.node(13,80,119,t("同步单元 SU","Sync unit SU"),count,Number(count)===1?"held":"active");
    g.path([[132,104],[159,104]],!empty(q));
    g.node(160,80,98,t("就绪队列","Ready queue"),q);
    g.path([[258,104],[281,104]],!empty(result));
    const euState=tabular?eu:/busy|忙/.test(eu)?"D":empty(result)?"—":"C";
    g.node(284,80,143,t("执行单元 EU","Execution unit"),euState);
    g.path([[354,129],[354,145]]);
    g.node(282,147,146,t("C 的输出","C output"),result,empty(result)?"dim":"done");
  };

  diagrams["care-strand-window"]=(g,r,s,step,rows,tabular)=>{
    const lanes=tabular?[1,2]:[1],max=rows.length,dx=365/max;
    g.text(67,17,t("调度时刻","Issue tick"),"name",260);
    for(let i=0;i<max;i++)g.text(75+i*dx,36,i,"small",dx-6);
    lanes.forEach((col,lane)=>{
      const y=50+lane*58;
      g.text(8,y+14,tabular?(lane?"[B,C]":"B / C"):(s.group?"[B,C]":"B / C"),"name",60);
      rows.forEach((row,i)=>{
        const event=String(row[col]), wait=empty(event)||/Await|等待/.test(event);
        g.box(66+i*dx,y,dx-2,34,i>step?"dim":wait?"held":"done");
        const code=event.match(/\[B,C\]|[ABC](?=\s|$|·)/)?.[0]??event.match(/[xbtr]=\d+/)?.[0]??(wait?"·":"✓");
        g.text(70+i*dx,y+21,i>step?"·":code,"value",dx-9);
      });
    });
    const y=52+lanes.length*58;
    if(tabular){
      g.node(12,y,201,t("分开发射","Separate"),r[1]);
      g.node(222,y,207,t("合组发射","Combined"),r[2]);
    }else{
      g.node(12,y,129,t("本拍发射","Issued"),r[1]);
      g.node(151,y,96,"b",r[2]);
      g.node(259,y,96,"c",r[3]);
    }
  };

  diagrams["trips-block-commit"] = (g, row, settings, step, rows) => {
    // The simulation supplies the events, including a possible squash before A commits.
    const begin = 78, end = 408, registerY = 158;
    const x = index => begin + (end - begin) * index / (rows.length - 1);
    const line = (x1, y1, x2, y2, attrs = {}) => g.el("line", {
      x1, y1, x2, y2, stroke:"#535861", "stroke-width":1.35, ...attrs
    });
    const text = (px, py, value, anchor = "start") => {
      const label = g.text(px, py, value, "small");
      label.setAttribute("text-anchor", anchor);
    };
    if (matchMedia("(max-width: 440px)").matches) {
      g.fitWidth(275);
      // Turn the time axis downwards so phone labels can keep their natural size.
      const xs = [59, 133, 213], top = 51, stride = 37;
      const endY = top + stride * (rows.length - 1);
      for (const [i, title] of ["A","B","R7"].entries()) {
        text(xs[i],20,title,"middle");
        line(xs[i],26,xs[i],endY+10,{stroke:"#c4c8ce","stroke-dasharray":"2 4"});
      }
      for (const [i,event] of rows.entries()) {
        const y = top + stride*i;
        const preceding = rows[i-1];
        const happened = i <= step;
        const ink = happened ? "#353941" : "#a3a9b1";
        if (step === i) g.el("path",{d:`M9 ${y-5}l8 5-8 5z`,fill:"#353941"});
        if (i === 0) {
          text(xs[2],y+5,"0","middle");
          for (const x of xs.slice(0,2)) g.el("circle",{cx:x,cy:y,r:4,fill:"white",stroke:ink});
          continue;
        }
        for (const [j, value] of [[1,4],[2,settings.v]]) {
          if (preceding[j] === event[j]) continue;
          const x = xs[j-1];
          if (event[j] === t("完成","Complete")) {
            g.el("circle",{cx:x,cy:y,r:7,fill:happened?"#e5a023":"white",stroke:ink});
            if (happened) text(x+12,y+5,value);
          } else if (event[j] === t("撤销","Squashed")) {
            line(x-6,y-6,x+6,y+6,{stroke:ink,"stroke-width":2.5});
            line(x-6,y+6,x+6,y-6,{stroke:ink,"stroke-width":2.5});
          } else {
            line(x-7,y,x+7,y,{stroke:ink,"stroke-width":3.5});
            line(x+9,y,xs[2]-12,y,{stroke:ink,"stroke-dasharray":happened?"none":"2 4"});
            if (happened) text(xs[2],y+5,value,"middle");
          }
        }
      }
      text(8,endY+39,t("完成","Complete"));
      g.el("circle",{cx:82,cy:endY+35,r:5,fill:"#e5a023",stroke:"#946422"});
      line(110,endY+35,124,endY+35,{"stroke-width":3});
      text(131,endY+39,t("提交","Commit"));
      if (settings.miss) text(199,endY+39,t("× 撤销","× Squash"));
      text(8,endY+63,t("当前 R7 = ","Current R7 = ")+row[3]);
      return;
    }
    const axis = {stroke:"#c1c5ca"};
    const start = x(0), now = x(step);
    text(begin, 18, t("完成","Complete"));
    g.el("circle", {cx:begin-10, cy:14, r:4, fill:"#e5a023", stroke:"#946422"});
    line(193, 8, 193, 20, {"stroke-width":3});
    text(203, 18, t("提交","Commit"));
    if (settings.miss) text(287, 18, t("×  撤销","×  Squash"));
    text(6, 63, t("较早 A","Older A"));
    text(6, 108, t("较晚 B","Younger B"));
    text(6, registerY + 5, "R7");
    line(start, registerY, end, registerY, axis);
    text(start, registerY + 22, "0", "middle");
    for (const [column, y, value] of [[1, 58, 4], [2, 103, settings.v]]) {
      const ready = rows.findIndex(r => r[column] === t("完成","Complete"));
      const commit = rows.findIndex(r => r[column] === t("已提交","Committed"));
      const squash = rows.findIndex(r => r[column] === t("撤销","Squashed"));
      const finish = commit >= 0 ? commit : squash;
      line(start, y, x(finish), y, {...axis, "stroke-dasharray":"2 4"});
      line(start, y, x(Math.min(step, finish)), y);
      g.el("circle", {cx:start,cy:y,r:3,fill:"#fff",stroke:"#535861"});
      if (ready >= 0) {
        const arrived = step >= ready;
        g.el("circle", {cx:x(ready),cy:y,r:6,fill:arrived?"#e5a023":"white",stroke:arrived?"#946422":"#a0a5ad"});
        if (arrived) {
          text(x(ready), y-12, value, "middle");
          if (step > ready) line(x(ready)+6, y, x(Math.min(step,finish))-3, y, {stroke:"#ad7626", "stroke-width":2.2});
        }
      }
      if (commit >= 0) {
        const visible = step >= commit;
        const ink = visible ? "#454952" : "#b9bec5";
        line(x(commit), y-7, x(commit), y+7, {stroke:ink, "stroke-width":3});
        line(x(commit), y+9, x(commit), registerY-5, {stroke:ink, "stroke-dasharray":visible?"none":"2 4"});
        if (visible) {
          g.el("circle",{cx:x(commit),cy:registerY,r:4,fill:"#e5a023",stroke:"#946422"});
          text(x(commit), registerY+22, value, "middle");
        }
      } else {
        const ink = step >= squash ? "#535861" : "#b9bec5";
        line(x(squash)-4,y-4,x(squash)+4,y+4,{stroke:ink});
        line(x(squash)-4,y+4,x(squash)+4,y-4,{stroke:ink});
      }
    }
    g.el("path", {d:`M${now-4} 29h8l-4 6z`,fill:"#454952"});
    line(now, 36, now, registerY-4, {stroke:"#848991","stroke-dasharray":"1 4"});
    text(6, 201, t("当前 R7 = ","Current R7 = ") + row[3]);
  };

  diagrams["wave-memory-order"]=(g,r,s,step,rows)=>{
    const passed=rows.slice(0,step+1).map(row=>String(row[0]));
    const pending=tokens(r[1]);
    const w=(407/s.waves);
    for(let i=0;i<s.waves;i++){
      const x=14+i*w;
      const read=passed.some(e=>e.startsWith("L"+i+" → ")&&!/wait|等待/.test(e));
      const wrote=passed.some(e=>e.startsWith("S"+i+" → "));
      g.text(x,20,t("波次 ","Wave ")+i,"name",w-8);
      g.node(x,34,w-12,"L"+i,read?tokens(r[2])[i]:pending.includes("L"+i)?t("等待","waiting"):"—",read?"done":pending.includes("L"+i)?"held":"dim");
      g.path([[x+22,82],[x+22,99]],wrote);
      g.node(x,101,w-12,"S"+i,wrote?"✓":"—",wrote?"done":"dim");
      if(i<s.waves-1)g.path([[x+w-15,128],[x+w-7,128],[x+w-7,58],[x+w,58]],wrote);
    }
    g.node(14,169,122,t("内存 x","Memory x"),r[3]);
  };

  diagrams["darts-ready-pools"]=(g,r,s)=>{
    const queues=tokens(r[1],/\s*\/\s*/),run=tokens(r[2],/\s*\/\s*/);
    const unit=409/s.workers;
    queues.forEach((v,i)=>g.node(12+i*unit,14,s.policy?407:unit-12,s.policy?t("共享队列","Shared queue"):"Q"+i,v));
    for(let i=0;i<s.workers;i++){
      const x=12+i*unit;
      g.path([[s.policy?212:x+42,62],[s.policy?212:x+42,77],[x+42,77],[x+42,90]],!empty(run[i]));
      g.node(x,92,unit-12,"W"+i,run[i]);
    }
    g.slots(12,158,410,t("完成的 Codelet","Completed codelets"),empty(r[3])?[]:[...r[3]],"done");
  };

  diagrams["c64-tile-percolation"]=(g,r,s)=>{
    const local=tokens(r[1]);
    g.slots(13,11,415,t("片外数组","Off-chip array"),Array.from({length:s.words},(_,i)=>i+1));
    g.path([[70,62],[70,88]],/Stage|搬入/.test(r[0]));
    g.text(81,81,r[2]+" B","small",100);
    g.slots(13,91,215,t("本地暂存","Local tile"),filled(local,s.space));
    g.path([[228,124],[262,124]],/Scan|扫描/.test(r[0]));
    g.node(266,99,153,t("累计和","Running sum"),r[3],"done");
  };

  diagrams["maxeler-vector-stream"]=(g,r,s,step,rows)=>{
    const cells=String(r[2]).split(/\s*\|\s*/), w=397/s.depth;
    const held=step>0 && s.stall && Number(r[0])>=2 && Number(r[0])<=3 && !empty(cells.at(-1)) && rows[step-1][2]===r[2];
    cells.forEach((v,i)=>{
      const x=12+i*w;
      if(i)g.path([[x-21,62],[x-2,62]],!held);
      g.box(x,37,w-22,48,empty(v)?"dim":held?"held":"active");
      g.text(x+8,54,t("流水级 ","Stage ")+(i+1),"name",w-37);
      g.text(x+8,74,empty(v)?"∅":v,"value",w-37);
    });
    const caption=cells.every(empty) && step===rows.length-1
      ?t("流水线已排空","Pipeline drained")
      :held?t("输出端暂停，流水级保持原值","Sink paused · stages hold their tokens")
           :t("数据沿流水级向输出端推进","Pipeline advances toward the sink");
    g.text(12,20,caption,"name",403);
    g.slots(12,108,411,t("下游已接收","Accepted by sink"),tokens(r[3]),"done");
  };

  diagrams["plasticine-map-reduce"]=(g,r,s)=>{
    const pending=new Set(tokens(r[2]).map(Number));
    const served=new Map(tokens(r[1]).map(v=>v.split("→").map(Number)));
    const byBank=Array.from({length:s.banks},()=>[]);
    for(let i=0;i<s.lanes;i++){const addr=i*s.stride;byBank[addr%s.banks].push(addr);}
    g.text(12,19,t("通道地址","Lane addresses"),"name",170);
    g.text(251,19,t("PMU 存储体","PMU banks"),"name",175);
    const leftY=i=>39+i*32,bankY=i=>39+i*42;
    for(let i=0;i<s.lanes;i++){
      const addr=i*s.stride,b=addr%s.banks;
      g.path([[102,leftY(i)+10],[135,leftY(i)+10],[219,bankY(b)+10],[247,bankY(b)+10]],served.has(addr));
    }
    for(let i=0;i<s.lanes;i++){
      const addr=i*s.stride;
      g.box(12,leftY(i),89,23,served.has(addr)?"done":pending.has(addr)?"held":"dim");
      g.text(20,leftY(i)+16,"L"+i+"  @"+addr+" "+(served.has(addr)?"✓":pending.has(addr)?"…":"·"),"value",74);
    }
    byBank.forEach((_,b)=>{
      const current=[...served].find(([,bank])=>bank===b);
      g.box(250,bankY(b),169,24,current?"active":"dim");
      g.text(258,bankY(b)+16,"B"+b+(current?"  ← @"+current[0]:"  —"),"value",151);
    });
    const y=Math.max(50+s.lanes*32,54+s.banks*42);
    g.text(14,y,t("… 等待同一存储体   ✓ 本拍供数   · 已送出","… waiting for bank   ✓ served now   · delivered earlier"),"small",409);
    g.text(14,y+18,t("已供数通道","Lanes served")+"  "+r[3]+"/"+s.lanes+"     Σ = "+r[4],"note",409);
  };

  diagrams["ict-dpu-exeblock"]=(g,r)=>{
    const sums=tokens(r[2]),macs=tokens(r[1]),dest=String(r[0]).match(/PE([01])/);
    g.node(13,57,100,t("当前项","Term"),String(r[0]).split(" →")[0]);
    for(let i=0;i<2;i++){
      const y=20+i*80;
      g.path([[113,81],[134,81],[134,y+24],[158,y+24]],Number(dest?.[1])===i);
      g.node(160,y,123,"PE"+i+" · "+macs[i]+" MAC",String(sums[i]),Number(dest?.[1])===i?"active":"box");
      g.path([[283,y+24],[305,y+24],[305,81],[327,81]],!empty(r[3]));
    }
    g.node(329,57,98,t("归并","Reduce"),r[3],empty(r[3])?"dim":"done");
  };

  diagrams["ict-spu-context"]=(g,r,s)=>{
    const contexts=tokens(r[2]);
    const stalled=/No free|无空槽/.test(r[1]);
    g.node(12,17,154,t("发送上下文","Producer"),r[1],stalled?"held":"active");
    g.path([[166,41],[201,41]],!stalled);
    g.node(204,17,216,t("接收端加法","Receiver add"),"× 4   →   + 2");
    g.path([[271,65],[271,82]]);
    g.slots(13,85,408,t("等待加法的上下文槽","Context slots awaiting add"),filled(contexts,s.slots),"held");
    g.slots(13,151,408,t("已保存输出","Stored outputs"),tokens(r[3]),"done");
  };

  diagrams["swarm-chain"]=(g,r,s)=>{
    const out=tokens(r[2]);
    const selected=String(r[0]).match(/ctx([ABC])/);
    const chosen=selected?selected[1].charCodeAt(0)-65:-1;
    g.text(13,18,t("上下文的归属地","Context home locales"),"name",330);
    [0,1].forEach(i=>{
      const x=13+i*212;
      g.box(x,29,198,99,"box");g.text(x+8,48,"Locale "+i,"name",166);
      ["A","B","C"].forEach((c,j)=>{
        if(j%2!==i)return;
        const row=Math.floor(j/2);
        g.box(x+9,56+row*32,177,27,chosen===j?(/cancel/.test(r[0])?"held":"active"):empty(out[j])?"dim":"done");
        g.text(x+16,74+row*32,"ctx"+c+"    out["+c+"] = "+out[j],"value",159);
      });
    });
    if(chosen>=0){
      const remote=s.where&&chosen%2===1;
      if(remote)g.path([[179,116],[211,146],[248,116]],true);
      g.text(13,167, r[0]+"  ·  "+r[1],"note",411);
    }
  };

  diagrams["recursive-frame-return"]=(g,r,s)=>{
    const stack=tokens(r[1],/\s*→\s*/);
    const waiting=/waiting|等待/i.test(r[0]);
    g.stack(13,13,172,t("已分配的调用帧","Allocated call frames"),filled(stack.map(n=>"F("+n+")"),s.frames),waiting?"held":"active");
    const y=45+Math.max(stack.length-1,0)*27;
    g.path([[187,y],[208,y],[208,59],[230,59]],!empty(r[2]));
    g.node(232,35,181,t("返回目的","Return destination"),r[2]);
    g.node(232,104,181,t("调用者收到的结果","External result"),r[4],empty(r[4])?"dim":"done");
  };

  diagrams["pe-placement-budget"]=(g,r,s,step,rows)=>{
    const high=Math.max(...rows.map(row=>Number(row[2])));
    g.text(13,16,t("每个结果所需的服务拍数","Service ticks required per result"),"name",410);
    rows.forEach((row,i)=>{
      const y=31+i*37;const open=i<=step;
      g.text(13,y+18,row[0],"name",96);
      for(let k=0;k<high;k++){
        const w=Math.min(39,238/high);
        g.box(112+k*w,y,w-3,24,open&&k<Number(row[2])?(i===step?"held":"active"):"dim");
      }
      g.text(360,y+18,open?row[2]:"—","value",50);
    });
    g.text(13,198,t("目前的下界","Bound so far")+"  ≥  "+r[3],"value",406);
  };

  diagrams["fresh-breeze-chunks"]=(g,r,s,step)=>{
    // Fold the untouched sibling subtree at each level. One box is reachable from
    // both parents until a root is dropped. The selected side picks the copied edge.
    const old=!empty(r[3]),fresh=!empty(r[4]),depth=s.depth,dir=s.side?"R":"L",sibling=s.side?"L":"R";
    const xOld=28,xNew=292,cx=166;
    function visitPath(x,live,title,val){
      if(!live)return;
      for(let k=0;k<=depth;k++){
        const y=17+57*k;
        if(k<depth){
          g.path([[x+47,y+25],[x+47,y+53]],true);
          g.path([[x+(x===xOld?93:0),y+13],[cx+(x===xOld?0:100),y+26]],true);
        }
        g.box(x,y,95,26, k===depth?"done":"active");
        g.text(x+5,y+18,k===0?title:k===depth?String(val):dir+" · "+k,"value",84);
      }
    }
    for(let i=0;i<depth&&(old||fresh);i++){
      const y=30+57*i;
      g.box(cx,y,100,25,old&&fresh?"held":"box");
      g.text(cx+4,y+17,sibling+" "+t("子树","subtree")+" "+(i+1),"small",93);
    }
    if (!old && !fresh) {
      g.node(xOld,17,130,t("旧根 O","Old root O"),"∅","dim");
      g.node(xNew-16,17,130,t("新根 N","New root N"),"∅","dim");
    }
    visitPath(xOld,old,t("旧根 O","Old root O"),r[3]);
    visitPath(xNew,fresh,t("新根 N","New root N"),r[4]);
    g.text(13,66+57*depth,t("可达块","Reachable chunks")+" "+r[1]+"     "+t("共享块","Shared chunks")+" "+r[2],"note",412);
  };
  window.systemArt.experiments=diagrams;
})();
