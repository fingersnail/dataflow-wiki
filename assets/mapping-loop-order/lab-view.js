function drawLabFigure({capacity,groups,peak}) {
  const L=LabPlot.name,g=new LabPlot(L("Batch groups and live accumulators per PE","样本分组与每个 PE 同时占用的累加槽"),200);
  let sample=0;
  groups.forEach((n,i)=>{
    const x=15+sample*84;
    g.rect(x,35,n*84-6,56,"none","#8f99a8",{rx:4});
    g.text(x+(n*84-6)/2,27,L("Load W","装入 W")+" · "+(i+1));
    for(let j=0;j<n;j++){g.rect(x+6+j*84,48,65,29,"#dbe7f6","#8294af");g.text(x+38+j*84,68,"b"+sample++);}
  });
  g.text(16,118,L("Live slots in the largest group","最大组同时占用的累加槽"),{"text-anchor":"start"});
  for(let i=0;i<Math.max(peak,capacity);i++){
    const x=16+84*i,over=i>=capacity;
    g.rect(x,132,71,36,i>=peak?"white":over?"url(#hatch)":"#dbe7f6",over?"#a45442":"#7c889b");
    g.text(x+35,155,i>=peak?"—":"Σ b"+i);
  }
  g.text(16,192,peak<=capacity?L("All live sums fit.","所有活跃部分和都能保留。"):L("Hatched sums exceed the available slots.","斜线所示部分和超过槽位容量。"),{"text-anchor":"start"});
}
