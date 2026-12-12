flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const v=a?'−6':'6';
  if (!b) {
    box(64,8,166,26,'ReLU(2x)');
    const labels=['Composer','Arranger','Orchestrator','Mixer'];
    const values=['×2 → ReLU','C0 → C1',tr('核内原语','Core primitives'),tr('可执行文件','Executable')];
    labels.forEach((name,i)=>{
      const y=34+i*66,s=[.3,3.3,6.2,7.7][i],e=[2.55,5.6,7.5,8.9][i];
      text(123,y+21,name,'note','end');
      travel(wire('M147 '+y+'v40','control'),s,e,i+1,true);
      box(64,y+40,166,26,after(e,values[i]),i===3?'#fff6df':'#fff');
    });
  } else {
    box(9,10,276,100,'','#f1f6fa');
    text(20,26,'C0 · PIM','letter','start');
    box(20,55,58,30,'x = '+(a?'−3':'3'));
    box(119,18,56,24,'w = 2');
    wire('M147 42V53');
    op(147,70,16,'×');
    travel(wire('M78 70H131'),.3,1.3,a?'−3':3,true);
    travel(wire('M163 70H215'),1.5,2.7,v);
    box(215,55,54,30,after(2.7,v));
    box(9,178,276,111,'','#f8f7f3');
    text(114,195,'C1 · PNM','letter','start');
    text(147,132,tr('核间网络','Interconnect'),'note');
    travel(wire('M242 85V145H52V222'),3.25,5.7,v);
    box(25,222,54,30,after(5.7,v));
    travel(wire('M79 237H112'),6.25,7,v);
    box(112,222,70,30,'ReLU');
    travel(wire('M182 237H215'),7.4,8.6,a?0:6);
    box(215,222,54,30,after(8.6,a?0:6),'#fff6df');
  }
  return 310;
});
