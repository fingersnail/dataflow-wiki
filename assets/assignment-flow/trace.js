flowPair(({box,text,wire,op,travel,tr},b,a)=>{
  const x=a?5:3, at=b, w=0;
  text(147,17,'Y = X × W','letter');
  for (let c=0;c<2;c++) {
    const h=72+150*c;
    box(h-67,39,134,226,'','#fafbfd');
    text(h,55,tr('核 ','Core ')+c,'letter');
    box(h-55,78,48,29,c?'·':'X = '+x,c?'white':'#ffe7b4');
    box(h+7,78,48,29,w===c?'W = 2':'·',w===c?'#e2eff9':'white');
    op(h,183,18,'×');
    if(c!==at) wire('M'+h+' 202V224');
    box(h-32,225,64,29,t=>t>=8&&at===c?'Y = '+(x*2):'·',t=>t>=8&&at===c?'#ffe3a7':'white');
    text(h+34,184,t=>at===c&&t>=5.5&&t<7?x*2:'','live');
  }
  const h=72+150*at;
  const xp=wire('M41 107V127H'+(h-27)+'V147L'+(h-12)+' 169');
  const wp=wire('M'+(103+w*150)+' 107V143H'+(h+28)+'V149L'+(h+12)+' 169','control');
  travel(xp,1,5.5,x);travel(wp,2,5.5,2,true);
  travel(wire('M'+h+' 202V224'),7,8,2*x);
  text(147,284,tr('执行核 ','Compute ')+at+'   ·   W @ '+w,'letter');
  return 301;
});
