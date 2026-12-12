flowPair(({tr,text,box,wire,op,travel},full,small)=>{
  const values=[4,small?2:7], winner=full?'B':'A';
  text(56,17,tr('输入队首','Input head'));
  text(214,17,tr('发射前的条件','Before issue'));
  for (let i=0;i<2;i++) {
    const y=45+44*i, pick=i===full, blocked=!i&&full;
    text(12,y,'AB'[i],'letter');
    box(28,y-13,42,26,t=>pick&&t>=4?'·':values[i],t=>pick&&t<4?'#ffe5a9':'white');
    wire('M70 '+y+'H140','control');
    text(105,y-9,tr('非空','valid'),'note');
    box(142,y-13,143,26,t=>'AB'[i]+' ∧ '+tr('可写 ','free ')+'XY'[i]+(t<2?'':blocked?'  ×':'  ✓'),
      t=>t<2?'white':blocked?'#f1f1f1':'#e1eff9');
    const path=wire('M49 '+(y+13)+(i?'V112H91V134L77 153':'V64H24V134L52 153'));
    if(pick) travel(path,4,5.6,values[i]);
    const out=wire('M65 192V209H'+(i?112:22)+'V231');
    if(pick) travel(out,6.2,8,values[i]+1);
    text(i?112:22,276,'XY'[i],'letter');
    box(i?93:9,232,i?38:30,26,t=>blocked?9:pick&&t>=8?values[i]+1:'·',
      t=>pick&&t>=8?'#ffe5a9':'white');
  }
  wire('M9 245H2V25H130V35H141','control');
  wire('M131 245H137V98H141','control');
  wire('M285 45H291V124H254V143','control');
  wire('M183 102V143','control');
  box(145,144,137,45,'','#eff5fb');
  text(213,156,tr('优先选择','Priority'));
  text(213,177,t=>t<3.5?'A > B':'→ '+winner,'note');
  wire('M145 170H89','control');
  op(65,170,22,t=>t>=5.6&&t<6.2?values[full]+'+1':'+1');
  text(215,225,tr('本次发射','Issued'));
  text(215,272,t=>t>=5.6?values[full]+' + 1 = '+(values[full]+1):'','letter');
  text(215,250,t=>t<3.5?'·':winner+' → '+'XY'[full],'live');
  return 290;
})
