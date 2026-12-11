function drawLabFigure({capacity,groups,peak}) {
  const L=LabPlot.name,g=new LabPlot(L("Batch groups and live accumulators per PE","样本分组与每个 PE 同时占用的累加槽"),228);
  g.text(15,20,L("Each group plans 4 scalar W reads (2 k × 2 PEs).",
                   "每组计划读 4 个权重标量（两个 k × 两个 PE）。"),{"text-anchor":"start","font-size":13});
  let sample=0;
  groups.forEach((n,i)=>{
    const x=15+sample*84;
    g.rect(x,61,n*84-6,56,"none","#8f99a8",{rx:4});
    g.text(x+(n*84-6)/2,53,L("Group ","组 ")+(i+1));
    for(let j=0;j<n;j++){g.rect(x+6+j*84,74,65,29,"#dbe7f6","#8294af");g.text(x+38+j*84,94,"b"+sample++);}
  });
  g.text(16,144,L("Live slots in the largest group","最大组同时占用的累加槽"),{"text-anchor":"start"});
  for(let i=0;i<Math.max(peak,capacity);i++){
    const x=16+84*i,over=i>=capacity;
    g.rect(x,158,71,36,i>=peak?"white":over?"url(#hatch)":"#dbe7f6",over?"#a45442":"#7c889b");
    g.text(x+35,181,i>=peak?"—":over?"b"+i+L(" no slot", " 缺槽"):"Σ b"+i);
  }
  g.text(16,218,peak<=capacity?L("All live sums fit.","所有活跃部分和都能保留。"):L("Hatched sums exceed the available slots.","斜线所示部分和超过槽位容量。"),{"text-anchor":"start"});
}
