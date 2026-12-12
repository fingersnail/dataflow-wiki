flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const n=b?6:3, c=a?8:4, r=Math.min(n,5,c);
  text(10,15,tr('每拍字节数','Bytes per tick'),'dim','start');
  [tr('供给 A','Supply A'),tr('带宽 B','Memory B'),tr('计算 B','Compute B')].forEach((l,i)=>{
    const y=53+i*48, v=[n,5,c][i],s=[.3,3.15,4.35][i];
    text(9,y,l,'','start');
    wire('M94 '+y+'H262','guide');
    for(let j=0;j<8;j++)box(96+j*20,y-10,18,20,'',t=>j<v&&t>=s+(j+1)*.14?(i?'#d9ebf6':'#ffe4ae'):'#fff');
    text(274,y,after(s+1.15,v),'letter');
  });
  box(26,192,242,32,after(6.9,'min('+n+', 5, '+c+') = '+r),'#f5f8fa');
  travel(wire('M147 224V255'),7.35,8.55,r);
  box(63,255,168,28,after(8.55,r+tr(' 字节每拍',' bytes per tick')),'#fff6df');
  return 298;
});
