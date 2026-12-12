flowPair(({text,wire,travel,box,tr},split,a)=>{
  const n=split?2+a:1, at=[0,.6,3.22,4.56,6.35,7.61];
  const phase=t=>at.slice(1).filter(s=>t>=s+1.12).length;
  text(147,19,tr('发送区      跨区链路      接收区','Source       Crossing       Sink'),'letter');
  box(7,44,36,42,'P','#e9f3fa');box(251,44,36,42,'C','#e9f3fa');
  const X=i=>i===0?43:i===n?251:43+i*208/n;
  for(let i=1;i<n;i++){
    const x=X(i);
    box(x-18,48,36,34,t=>{
      const k=phase(t)-i;
      return k>=0&&k<3&&t<at[k+i+1]?'ABC'[k]:'·';
    },'#fff0d4');
    text(x,103,'R'+i,'dim');
  }
  for(let i=0;i<n;i++){
    const p=wire('M'+(X(i)+(i?18:0))+' 65H'+(X(i+1)-(i===n-1?1:19)));
    for(let k=0;k<3;k++)travel(p,at[k+i+1],at[k+i+1]+1.12,'ABC'[k]);
  }
  for(let i=1;i<=5;i++){
    const x=43+i*43;
    text(x,135,i,'letter');
    const send=i<=3?'ABC'[i-1]:'·',recv=i>=n&&i<n+3?'ABC'[i-n]:'·';
    box(x-20,155,40,29,t=>phase(t)>=i?send:'·');
    box(x-20,188,40,29,t=>phase(t)>=i?recv:'·','#fff2d9');
  }
  text(33,169,tr('发送','Send'));text(33,202,tr('到达','Arrive'));
  text(147,245,t=>t>=8.8?'3 + '+n+' − 1 = '+(n+2):'','live');
  return 267;
});
