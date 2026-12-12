flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const dest=b?95:225;
  [95,225].forEach((x,i)=>{
    text(x,16,tr('核 ','Core ')+i,'letter');
    for(let j=0;j<3;j++){
      const y=40+j*80, src=!i&&!j, consume=x===dest&&j===a+1;
      box(x-51,y,102,46,'',src||consume?'#eaf3fb':'#fafafa');
      if(src||consume){
        text(x,y+13,src?'3 × 2':'+ 1');
        text(x,y+32,src?after(2,6):after(8.55,'6 + 1 = 7'),'live');
      }
    }
  });
  [1,2,3].forEach(i=>text(18,i*80-17,'t'+i,'dim'));
  travel(wire('M95 86V95'),2.2,2.85,6);
  box(74,95,42,18,t=>t<2.85||t>=6.2?'·':6,'#fff6df');
  const path=a ? 'M116 104H160V184H'+dest+'V200' : b ? 'M95 113V120' : 'M116 104H225V120';
  travel(wire(path),6.2,8,6);
  text(147,277,'(0, 1) → ('+(b?0:1)+', '+(a+2)+')','note');
  return 298;
});
