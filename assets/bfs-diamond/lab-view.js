function drawLabFigure({source,adj,vertices,dist,pred,paths,dep,queue}) {
  const L=LabPlot.name,g=new LabPlot(L("Directed graph with shortest-path DAG and path counts","有向图、最短路径与路径条数"),221);
  const pos={s:[49,98],a:[180,49],b:[180,151],t:[318,98]};
  for(const v of vertices)for(const w of adj[v]){
    const [x,y]=pos[v],[u,z]=pos[w],d=Math.hypot(u-x,z-y),dx=(u-x)/d,dy=(z-y)/d,active=pred[w].includes(v);
    g.arrow(x+dx*24,y+dy*24,u-dx*24,z-dy*24,active?"#4779aa":"#a6a9ad",{"stroke-width":active?2.7:1.4,"stroke-dasharray":active?"none":"3 3"});
  }
  for(const v of vertices){
    const [x,y]=pos[v];g.circle(x,y,20,v===source?"#efcc93":isFinite(dist[v])?"#d4e4f4":"url(#hatch)");
    g.text(x,y+5,v,{"font-size":17,"font-weight":700});g.text(x,y+37,"d="+(isFinite(dist[v])?dist[v]:"∞")+"  σ="+paths[v]);
  }
  g.text(8,211,L("Dequeue","出队")+"  "+queue.join("  →  ")+"      "+["a","b"].filter(v=>v!==source).map(v=>"δ["+v+"]="+dep[v]).join("  "),{"text-anchor":"start","font-size":12});
}
