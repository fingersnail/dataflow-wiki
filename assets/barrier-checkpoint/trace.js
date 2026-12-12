flowPair(({text,box,wire,travel,op,tr},unaligned,a)=>{
  const v=a?6:3;
  text(147,16,tr('输入通道 · 蓝色为屏障','Inputs · blue barriers'),'letter');
  for(let i=0;i<2;i++){
    const x=65+164*i;
    text(x,45,i?'B':'A');
    const p=wire('M'+x+' 59V95H'+(i?169:125));
    travel(p,i?4.6:.2,i?5.92:1.59,'II',true);
    if(i)travel(p,2.35,4.42,v);
    if(!i&&!unaligned)text(x,119,t=>t>1.59&&t<5.92?tr('暂停','Paused'):'','note');
  }
  op(147,95,21,'Σ');
  text(147,138,t=>tr('当前 ','Live ')+(t<4.42?2:2+v),'letter');
  const at=unaligned?1.6:5.93;
  const save=wire('M125 107L76 163V193','control');
  travel(save,at,at+1.2,unaligned?2:2+v,true);
  if(unaligned)travel(wire('M229 95V193','control'),3.67,5.09,v,true);
  for(let i=0;i<2;i++){
    const x=76+153*i;
    box(x-52,194,104,30,t=>i?(unaligned&&t>=5.09?v:'·'):t>=at+1.2?(unaligned?2:2+v):'·','#e9f4fd');
    text(x,244,i?tr('通道','Channel'):tr('状态','State'),'note');
  }
  text(147,276,t=>t<8?'':tr('恢复后 ','Restored ')+(unaligned?'2 + '+v+' = ':'')+(v+2),'live');
  return 296;
});
