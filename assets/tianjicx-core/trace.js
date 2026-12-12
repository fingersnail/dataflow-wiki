flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const x=a?'−3':3,v=a?'−6':6,y=a?0:6;
  if (!b) {
    box(6,7,282,310,'','#f5f8fa');
    text(18,24,'FCore','letter','start');
    box(17,46,66,247,'','#e7f1f8');
    text(50,64,tr('控制器','Control'),'note');
    box(102,17,170,62);
    text(187,32,tr('共享存储','Shared memory'));
    box(113,45,63,24,'x = '+x);
    box(199,45,63,24,'w = 2');
    [105,163,221,279].forEach((p,i)=>{
      wire('M83 '+(p+13)+'H106','control');
      box(106,p,114,26,[tr('轴突 · 重排','Axon · reorder'),tr('树突 · 乘加','Dendrite · MAC'),tr('胞体 · 整流','Soma · ReLU'),tr('路由器','Router')][i]);
      text(261,p+13,after([2.4,4.2,5.8,6.6][i],[x,v,y,y][i]),'live');
    });
    travel(wire('M144 69V105'),.3,2.4,x);
    travel(wire('M231 69V148H207V163'),3.2,4,2,true);
    travel(wire('M152 131V163'),3.2,4,x);
    travel(wire('M152 189V221'),4.5,5.8,v);
    travel(wire('M152 247V279'),6.05,6.6,y);
    wire('M163 305V331');
  } else {
    [12,209].forEach((p,i)=>{
      box(6,p,282,110,'',i?'#fcf7ee':'#f5f8fa');
      text(17,p+16,tr('相位组 ','Phase group ')+(i?'B':'A'),'letter','start');
      box(17,p+34,143,62);
      text(88,p+48,'FCore '+i);
      text(88,p+76,i?after(8.7,'M[0] = '+y,'M[0] = ·'):after(5.8,'ReLU = '+y,'x = '+x),'live');
      box(198,p+46,76,36,tr('路由器','Router'));
    });
    travel(wire('M160 76H198'),6.05,6.6,y);
    travel(wire('M236 94V255'),6.8,8,y);
    travel(wire('M198 273H160'),8.1,8.7,y);
    text(107,157,tr('异步传输','Asynchronous link'),'note');
    text(107,181,t=>t<2.4?'·':t<5.8?'2 × '+x:'max(0, '+v+')');
  }
  return 338;
});
