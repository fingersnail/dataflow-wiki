flowPair(({box,text,wire,travel,tr},copy,a)=>{
  const v=a?5:2;
  text(147,17,tr('权重位置','Weight locations'),'letter');
  box(8,40,83,34,t=>copy||t<6?'P   W='+v:'P   ·','#fff1d6');
  box(201,40,84,34,t=>t<5?'Q   ·':'Q   W='+v,'#e3f0fb');
  travel(wire('M91 57H200'),1,5,v);
  wire('M244 74V99H147V121','control');
  text(182,88,t=>t>=5?'done':'…','note');
  box(58,122,178,32,t=>'W @ '+(t<6?'P':copy?'P, Q':'Q'));
  for(let i=0;i<2;i++){
    const x=i?231:63;
    if(i||copy)wire('M147 155V178H'+x+'V206','control');
    box(x-43,207,86,32,t=>('PQ'[i])+((t<6?!i:i||copy)?'  ✓':'  ·'));
  }
  text(147,261,tr('可本地读取','Local read possible'));
  return 277;
});
