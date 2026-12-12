flowPair(({text,box,wire,travel,tr},fold,a)=>{
  const n=5+2*a, cap=fold?6:3;
  const pos=[[56,96],[147,96],[238,96],[238,176],[147,176],[56,176]];
  text(147,16,tr('一行部分和','One row of partial sums'),'letter');
  for(let i=0;i<n;i++)text(147+(i-(n-1)/2)*36,44,'c'+(i+1),i>=cap?'note':'');
  pos.forEach(([x,y],i)=>{
    const at=[.47,1.48,2.53,4,5.48,7.16][i];
    box(x-31,y-19,62,38,t=>t>=at&&i<Math.min(cap,n)?'c'+(i+1):'·',t=>t>=at&&i<Math.min(cap,n)?'#fff0c8':'#f3f6f9');
    if(i>0&&i<Math.min(n,cap)){
      const p=wire(i===3?'M238 115V156':i<3?'M'+(x-60)+' 96h28':'M'+(x+60)+' 176h-28');
      travel(p,at-.74,at,i+1);
    }
  });
  const left=n-Math.min(cap,n);
  if(left)travel(wire(fold?'M56 195V217H109V244':'M269 96H281V220H181V244','control'),7.3,8.71,cap+1,true);
  box(48,245,198,30,t=>t<7.3?'·':(fold?tr('溢出 ','Overflow '):tr('行外剩余 ','Outside row '))+left,'#e5f1fb');
  return 293;
});
