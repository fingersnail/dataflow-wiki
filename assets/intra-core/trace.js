flowPair(({box,text,wire,tr},b,a)=>{
  const lanes=[['C',b?['A','B','A','B','A',a?'A':'·']:['A','A','A',a?'A':'B','B',a?'B':'·']],['B',b?['·','B','·','B','·','·']:['·','·','·',a?'·':'B','B',a?'B':'·']]];
  text(147,20,tr('阵列占用 · 时间向右','Array use over time'),'letter');
  lanes.forEach(([label,values],j)=>{
    const y=64+j*56;
    text(16,y,label,'letter');
    values.forEach((v,i)=>{
      box(33+42*i,y-15,42,30,t=>t>=i*1.35+.35?v:'',t=>t<i*1.35+.35?'white':v==='·'?'#f2f2f2':v[0]==='A'?'#ffe3a7':'#e2eff9');
      if(!j)text(54+42*i,184,i+1);
    });
  });
  wire('M32 165H289');
  text(147,213,t=>t<8?'':tr('B 首次执行 ','First B ')+(b?2:a?5:4),'letter');
  return 234;
});
