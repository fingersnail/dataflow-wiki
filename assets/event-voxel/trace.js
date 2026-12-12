flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const v=a?['−1','+1']:['+1','−1'];
  [56,238].forEach((x,i)=>{
    const s=i*3;
    text(x,20,i?'t = 2':'t = 0','dim');
    op(x,51,16,v[i]);
    travel(wire('M'+x+' 67L'+(b?x:i?162:132)+' 125'),s+.3,s+2.45,v[i],!!i);
  });
  if(!b){
    op(147,134,17,'Σ');
    text(212,147,t=>t<2.45?'·':t<5.45?v[0]:'0','live');
    travel(wire('M147 151V197'),6.3,8.3,0);
    box(110,197,74,34,after(8.3,0),'#fff5df');
  }else{
    [56,147,238].forEach((x,i)=>{
      const z=i===1?0:v[i/2];
      box(x-26,125,52,28,after([2.45,0,5.45][i],z,0));
      travel(wire('M'+x+' 153V197'),6.3,8.3,z);
      box(x-26,197,52,34,after(8.3,z),'#fff5df');
      text(x,252,'t'+i,'dim');
    });
  }
  text(147,279,tr('同一像素 (x, y)','One pixel (x, y)'),'note');
  return 297;
});
