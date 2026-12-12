flowPair(({box,text,wire,travel,tr}, b, a) => {
  const n=4-a, groups=b+1, results=[8,9,10,5];
  const after=(s,v,empty='·')=>t=>t>=s?v:empty;
  for(let j=0;j<groups;j++){
    const x=b?73+148*j:147;
    const input=wire('M'+x+' 32V71');
    const output=wire('M'+x+' 126V170');
    box(x-57,71,114,55,'','#eaf3fb');
    text(x,86,'AG '+j,'letter');
    text(x,109,after(2.2,'W = [2, 3]'));
    const jobs=[];
    for(let i=j;i<n;i+=groups){
      const r=Math.floor(i/groups), start=r?6.1+(r-1)*.98:3.2;
      const end=r?start+.86:5.7;
      const mid=(start+end)/2;
      jobs.push({i,start,end});
      travel(input,start,mid-.05,'x'+(i+1),true);
      travel(output,mid+.05,end,results[i]);
      box(x-63,171+29*r,126,24,after(end,'y'+(i+1)+' = x'+(i+1)+'·W = '+results[i]),
          after(end,'#ffefcc','white'));
    }
    text(x,15,t=>{
      const job=jobs.find(q=>t<q.end);
      return job?'x'+(job.i+1)+' = '+['[1, 2]','[3, 1]','[2, 2]','[1, 1]'][job.i]:'·';
    },'note');
  }
  text(147,303,after(8.95,tr('计算轮数 ','Compute rounds ')+Math.ceil(n/groups)),'live');
  text(147,329,after(8.95,tr('每轮收一个 · 接收轮数 ','One per round · receive rounds ')+n),'note');
  return 348;
});
