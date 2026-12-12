flowPair(({text,box,op,wire,travel,tr},delta,a)=>{
  const d=a?-1:2, x=3+d, diff=x*x-9;
  const col=delta?['2 × 3 × Δ','Δ × Δ']:['3²','(3 + Δ)²'];
  const terms=delta?[6*d,d*d]:[9,x*x];
  text(147,18,tr('上次输入 3','Prior input 3')+'    Δ = '+d,'letter');
  for(let i=0;i<2;i++){
    const h=68+158*i;
    box(h-54,44,108,32,col[i]);
    travel(wire('M'+h+' 76V111'),3.15,4.2,delta||i?d:3,true);
    box(h-39,112,78,31,t=>t>=4.2?terms[i]:'·','#fff2d2');
    travel(wire('M'+h+' 143V189H'+(i?166:128)),4.4,5.89,terms[i]);
  }
  op(147,189,18,delta?'+':'−');
  if(!delta)text(147,160,tr('新减旧','New − old'),'dim');
  travel(wire('M147 207V243'),6.1,8.15,diff);
  box(89,244,116,29,t=>t<8.15?'Δy':'Δy = '+diff,'#e1f0f6');
  text(147,294,t=>t>=8.15?'9 + ('+diff+') = '+x*x:'','letter');
  return 311;
});
