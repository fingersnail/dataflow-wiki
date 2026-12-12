flowPair(({box,wire,text,travel,tr},b,a)=>{
  const keep=a?[1,3,4]:[0,2,4];
  text(147,17,tr('重要性 · 取前三项','Importance · keep top 3'),'letter');
  for(let i=0;i<5;i++){
    const x=35+i*56, k=keep.indexOf(i);
    text(x,42,(a?[2,9,1,8,7]:[9,2,8,1,7])[i]);
    box(x-23,55,46,29,'ABCDE'[i],k<0?'white':'#ffe3ab');
    text(x,103,k<0?0:1,'note');
    if(k<0)continue;
    const target=b?73+74*k:x;
    travel(wire('M'+x+' 122L'+target+' 170'),1+k,5+k,'ABCDE'[i]);
    box(target-23,171,46,28,t=>t>=5+k?'ABCDE'[i]:'·','#fff1d2');
    text(target,220,t=>t>=5+k?i:'','note');
  }
  if(!b)for(let i=0;i<5;i++)if(!keep.includes(i))box(12+56*i,171,46,28,'×','#eef1f5');
  text(147,252,b?tr('3 个存储槽','3 stored rows'):tr('5 个存储槽','5 stored rows'),'letter');
  return 270;
});
