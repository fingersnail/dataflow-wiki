flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const v = a ? 8 : 4;
  const xs = [70,224];
  xs.forEach((x,i)=>{
    box(x-44,10,88,26,i ? '4 × '+(a+1) : '2 × 3');
    const m = b ? x : 147, z=i?v:6, start = !b && i ? 3.25 : 0.2;
    travel(wire('M'+x+' 36 L'+m+' 74'),start,start+1,i?(a?'4×2':'4×1'):'2×3',true);
    if (b || !i) op(m,90,16,'×');
    travel(wire('M'+m+' 106 L'+x+' 146'),start+1.2,start+2.45,z);
    box(x-24,146,48,28,after(start+2.45,z),'#fff6df');
    travel(wire('M'+x+' 174 L'+(i?162:132)+' 208'),6.2,7.3,z);
  });
  op(147,214,16,'+');
  travel(wire('M163 214H222'),7.55,8.6,v+6);
  box(222,200,54,28,after(8.6,v+6),'#ecf6fb');
  text(147,259,b?tr('两只乘法器 · 一轮','Two multipliers · one round'):tr('一只乘法器 · 两轮','One multiplier · two rounds'),'note');
  return 278;
});
