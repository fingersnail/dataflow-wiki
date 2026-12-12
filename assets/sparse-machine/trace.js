flowPair(({text,wire,op,box,travel,tr},miss,a)=>{
  const b=a?7:5;
  for(let i=0;i<2;i++){
    const x=62+170*i, c=i?3+miss:3;
    text(x,15,'AB'[i]+tr(' · 扫描',' · Scan'),'letter');
    box(x-52,31,104,29,'['+i+', '+c+', S]');
    const p=wire('M'+x+' 60V95H'+(i?170:124));
    travel(p,.21+i*.88,1+i*.88,i);
    travel(p,2.04,2.9,c);
    box(x-48,155,48,30,i?8:2);
    box(x,155,48,30,i?b:4,t=>!miss&&t>=5.56?'#fff1c8':'white');
    const ref=wire('M'+(i?162:132)+' 112V146H'+(x+24)+'V154','control');
    if(!miss)travel(ref,4.05,5.56,1,true);
    text(x,130,t=>t<5.56?'':miss?tr('未读取','No read'):'ref = 1','note');
    text(x-9,204,t=>!miss&&t>=5.56?'['+1+'] = '+(i?b:4):'','live');
    const out=wire('M'+(x+24)+' 185V225H'+(i?166:128));
    if(!miss)travel(out,6.1,7.56,i?b:4);
  }
  op(147,95,22,'∩');
  text(147,138,t=>t<2.9?'':miss?'∅':'k = 3','note');
  op(147,225,18,'×');
  if(!miss)travel(wire('M147 243V276'),7.62,8.76,b*4);
  text(147,294,t=>t>=8.76?tr('点积 ','Dot product ')+(miss?0:b*4):'','live');
  return 312;
});
