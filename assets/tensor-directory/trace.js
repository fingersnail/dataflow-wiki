flowPair(({box,text,wire,travel,tr},b,a)=>{
  const n=a?6:5, slow=b?4:2;
  const written=t=>Math.min(n,1+Math.floor(t/1.1));
  const used=(t,j)=>Math.min(j?slow:n,Math.max(0,Math.floor((t-(j?2.6:1))/1.12)));
  for(const [j,y] of [50,134,218].entries()){
    const count=t=>j?used(t,j-1):written(t);
    text(147,y-23,t=>[tr('已写入','Written'),'Y','U'][j]+'   '+count(t),'letter');
    for(let i=0;i<n;i++){
      const x=29+i*39;
      box(x,y,34,28,t=>count(t)>i?i:'·',t=>count(t)<=i?'white':!j&&i<used(t,1)?'#e1eff9':'#ffe3a7');
    }
  }
  for(const [i,y] of [134,218].entries()){
    const path=wire(i?'M16 64H10V232H16':'M270 64H285V148H270');
    for(const y of [64,i?232:148]) {
      box(i?16:260,y-10,10,20,'','#d0e4f4');
    }
    for(let k=0;k<(i?slow:n);k++){
      const end=(i?2.6:1)+(k+1)*1.12;
      travel(path,end-.92,end,k,!!i);
    }
  }
  text(147,267,tr('蓝色接口 · 公共读写端口','Blue tabs · shared ports'),'dim');
  text(147,291,t=>tr('可释放前缀','Reclaimable prefix')+'   '+used(t,1),'note');
  text(147,314,t=>'used(Y) = '+used(t,0)+'    used(U) = '+used(t,1),'letter');
  text(147,337,t=>tr('活跃块','Live tiles')+'   '+(written(t)-used(t,1)),'letter');
  return 353;
});
