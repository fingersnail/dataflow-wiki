flowPair(({wire,travel,box,text,tr},fast,a)=>{
  const slow=a?6:4, d=fast?2:slow;
  box(22,15,250,33,tr('共享存储  M','Shared memory  M'),'#edf3f7');
  for(let i=0;i<2;i++){
    const x=78+138*i, dep=i!==fast;
    const yy=i?125:91;
    const p=wire('M'+x+' 48V'+(yy-2));
    text(x+22,70,i?slow:2,'dim');
    box(x-54,yy,108,30,dep?'p ← M[p]':'z ← M[q]',dep?'#fff0cd':'white');
    travel(p,.38,i?2.72:1.36,dep?'p':'z',!dep);
    if(dep){
      travel(wire('M'+x+' '+(yy+30)+(i?'v15h67V33h-10':'v15h-65V33h10'),'control'),3.1,5.85,'p',true);
      travel(p,5.96,i?8.76:7.37,'p');
    }
  }
  text(147,192,t=>t>=5.9?'L2 ← p    ·    t = '+d:tr('依赖链 · 时间','Dependent loads · time'),'letter');
  for(let i=0;i<2;i++){
    const x=28+d*19*i;
    box(x,214,d*19,27,t=>t>=(i?5.96:.38)?'L'+(i+1):'',i?'#deeffb':'#fff0cd');
  }
  [0,d,2*d].forEach(k=>text(28+k*19,257,k,'dim'));
  text(147,282,t=>t>=8.8?tr('依赖链 ','Chain ')+2*d+'   ·   '+tr('含 z ','With z ')+Math.max(2*d,slow):'','letter');
  return 300;
});
