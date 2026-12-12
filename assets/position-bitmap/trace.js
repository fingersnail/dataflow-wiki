flowPair(({box,wire,text,travel,tr},b,a)=>{
  const keep=a?[1,3,4]:[0,2,4];
  text(147,17,tr('原始位置','Original position'),'letter');
  for(let i=0;i<5;i++){
    const x=35+i*56, k=keep.indexOf(i);
    text(x,42,i);
    box(x-23,55,46,29,'ABCDE'[i],k<0?'white':'#ffe3ab');
    text(x,103,k<0?0:1,'note');
    if(k<0)continue;
    const target=73+k*74;
    travel(wire('M'+x+' 122L'+target+' 170'),1+k,5+k,'ABCDE'[i]);
    box(target-23,171,46,28,t=>t>=5+k?'ABCDE'[i]:'·','#fff1d2');
    text(target,220,t=>t>=5+k?b?i:k:'','note');
  }

  text(147,252,b?tr('原位置','Original indices'):tr('存储下标','Packed indices'),'letter');
  return 270;
});
