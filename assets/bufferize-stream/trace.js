flowPair(({box, text, wire, travel, tr}, reuse, a) => {
  const row = [2, a ? 8 : 5], value = '['+row.join(', ')+']';
  const burst = (path, at) => row.forEach((v,k) => travel(path, at+.48*k, at+.48*k+.46, v));
  const reads = t => t < .35 ? 0 : reuse || t < 5.2 ? 1 : 2;
  text(147, 17, t => tr('外存整行读取 ', 'DRAM row reads  ') + reads(t), 'letter');
  box(8, 34, 122, 32, 'DRAM  '+value);
  if (reuse) {
    burst(wire('M69 66V111'), .35);
    box(8,112,122,32,'Bufferize', '#eef2f6');
    burst(wire('M130 128H172'), 1.38);
    text(230,94,'SRAM','letter');
    box(173,112,113,32,t => t<2.32?'·':'X = '+value, '#fff2d2');
    text(76,176,tr('引用','Reference'),'note');
    text(233,176,tr('读出','Read'));
    for (let i=0; i<2; i++) {
      const at = 2.45+i*3.25, y = 197+i*68;
      const ref = wire('M'+(i?13:30)+' 144V'+(y+15)+'H86','control');
      travel(ref, at, at+.95, 'X', true);
      const access = wire('M'+(i?281:264)+' 144V'+(y+15)+'H208');
      burst(access, at+1);
      box(87, y, 120, 30, 'Streamify '+(i+1), t => t>=at+.95 && t<at+1.94 ? '#deeffb' : 'white');
      text(147, y+46, t => t < at+1.94 ? '·' : value, 'live');
    }
  } else {
    text(147, 133, tr('每次遍历都从外存取数', 'One DRAM load per pass'), 'dim');
    for (let i=0; i<2; i++) {
      const y = 197+i*68, at = i?5.2:.35;
      const read = wire('M'+(i?13:30)+' 66V'+(y+15)+'H86');
      row.forEach((v,k) => travel(read, at+k*.55, at+k*.55+2.1, v));
      box(87, y, 120, 30, tr('遍历 ','Pass ')+(i+1));
      text(147, y+46, t => t < at+2.65 ? '·' : value, 'live');
    }
  }
  return 328;
});
