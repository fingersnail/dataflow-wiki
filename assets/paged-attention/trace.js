flowPair(({text,box,wire,travel,tr},cow,a)=>{
  const next=a?9:6;
  const moved=t=>cow&&t>=6.35;
  for(let i=0;i<2;i++){
    const x=73+148*i;
    text(x,17,tr('序列 ','Sequence ')+'AB'[i],'letter');
    box(x-60,38,120,32,t=>'L0 → '+(!i&&moved(t)?'P2':'P7'),'#e7f2fb');
  }
  const old=wire('M88 70L194 147','control',t=>!moved(t));
  travel(old,.24,1.97,'A',true);
  if(cow)travel(wire('M73 70V147','control',moved),6.36,7.46,'A',true);
  travel(wire('M221 70V147','control'),.24,1.97,'B',true);
  for(let i=0;i<2;i++){
    const x=73+148*i;
    box(x-61,148,122,70,'','#fafbfd');
    text(x,164,t=>(i?'P7':'P2')+'   ref = '+(i?(moved(t)?1:2):(moved(t)?1:0)),'letter');
    for(let k=0;k<3;k++)box(x-53+36*k,180,34,27,t=>{
      if(k===2)return !i&&cow&&t>=8.28?next:'·';
      return i||cow&&t>=4.33+k*1.42?[2,5][k]:'·';
    },k===2?'#fff0cd':'white');
  }
  if(cow){
    const p=wire('M215 218V245H73V219','data',t=>t>=3.1&&!moved(t));
    travel(p,3.1,4.33,2);travel(p,4.52,5.75,5);
    travel(wire('M123 126V180','guide',t=>t>=7.56&&t<8.28),7.56,8.28,next);
  }
  text(147,276,t=>moved(t)?'A → P2     B → P7':cow&&t>=3.1?tr('P2 已预留，尚未登记','P2 reserved · not yet mapped'):tr('共享前缀','Shared prefix'),'note');
  return 296;
});
