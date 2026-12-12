flowPair(({tr, text, box, wire, travel}, example, a) => {
  const data = a ? [2,4,6,8] : [1,2,3,4], order = [0,2,1,3];
  if (!example) {
    const stages = [
      tr('Linalg · 张量运算', 'Linalg operations'),
      tr('分块、展开与循环次序搜索', 'Tiling and loop exploration'),
      tr('数据流任务与 itensor', 'Dataflow tasks and itensors'),
      tr('核融合与布局转换器生成', 'Fusion and layout conversion'),
      tr('分配 FIFO 与缓冲区', 'FIFO sizing and buffer allocation')
    ];
    const when = [0,1.1,2.45,3.45,5.1,6.45];
    stages.forEach((stage,i) => {
      const y = 10+i*49;
      box(20,y,254,31,stage,t => t<when[i]?'white':t<when[i+1]?'#ffebbc':'#edf3f7');
      if(i<4) wire('M147 '+(y+31)+'v17');
    });
    wire('M147 237V253H73V272');
    wire('M147 237V253H221V272');
    box(6,273,134,31,tr('硬件代码','Hardware code'),t=>t>=6.45?'#ffebbc':'white');
    box(154,273,134,31,tr('主机运行时','Host runtime'),t=>t>=6.45?'#ffebbc':'white');
    text(73,321,tr('执行内核','Execute kernels'),'dim');
    text(221,321,tr('传输与同步','Transfer and sync'),'dim');
  } else {
    const list = ids => ids.map(i => data[i]).join('  ');
    for (let i=0; i<2; i++) {
      const x=75+144*i;
      text(x,20,i?tr('按列取','Column reads'):tr('按行发','Row writes'),'letter');
      box(x-63,36,126,31,i?list(order):list([0,1,2,3]),'#f4f6f8');
      wire('M'+x+' 67V83L'+(i?189:105)+' 106','control');
    }
    box(47,107,200,32,tr('第二项','Item 2')+'    '+data[1]+'  ≠  '+data[2],t=>t>=2.45?'#ffebbc':'white');
    wire('M147 139V166');
    box(33,167,228,31,tr('插入布局转换器','Insert layout converter'),t=>t>=3.45?'#deeffb':'white');
    text(28,228,tr('写','In'),'letter');
    text(28,288,tr('读','Out'),'letter');
    for (let k=0;k<4;k++) {
      const x = 72+55*k, to = 72+55*order[k];
      const at = 6.55+.54*order[k];
      box(x-21,214,42,28,t=>t>=4+.49*k?data[k]:'·');
      travel(wire('M'+x+' 242L'+to+' 273'),at,at+.72,data[k]);
      box(to-21,274,42,28,t=>t>=at+.72?data[k]:'·','#fff2d2');
    }
    text(157,321,tr('消费者按列收到四项','Consumer reads column order'),'note');
  }
  return 340;
});
