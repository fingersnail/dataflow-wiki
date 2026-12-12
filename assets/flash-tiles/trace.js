flowPair(({text,box,wire,travel,op,tr},online,a)=>{
  const k=a?4:2, u=1/k, v=17, result=(2+k*v)/(1+k);
  const n=online?2*u+v:2+k*v, d=online?1+u:1+k;
  for(let i=0;i<2;i++){
    const x=74+146*i;
    text(x,18,(i?'ln '+k:'0')+'    V = '+(i?v:2),'letter');
    box(x-58,39,116,31,t=>t<3.2&&i?'·':!i&&online&&t<3.2?'(1, 2)':i?(online?'(1, 17)':'('+k+', '+k*v+')'):(online?'('+u+', '+2*u+')':'(1, 2)'),i?'#fff1cb':'#e3f1fd');
    if(!i)text(x,91,t=>t>=3.2&&online?'× '+u:'','note');
    const route=wire('M'+(x+(i?0:42))+' 70L'+(i?171:126)+' 139');
    travel(route,4.1,5.64,i?'B':'A',!i);
  }
  box(51,140,192,34,t=>t<5.64?'Σ':tr('分子 ','Weighted ')+n+'    '+tr('分母 ','Sum ')+d);
  text(147,119,tr('相加','Add'),'dim');
  travel(wire('M102 174L132 212'),6.15,7.18,'N');
  travel(wire('M192 174L162 212'),6.15,7.18,'D',true);
  op(147,228,21,'÷');
  text(147,277,t=>t>=7.3?n+' ÷ '+d+' = '+result:'','live');
  return 294;
});
