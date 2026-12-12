flowPair(({text,box,wire,travel,tr},group,a)=>{
  const short=a?3:1;
  for(let i=0;i<2;i++){
    const n=i?short:4,w=group?n:4,y=16+125*i;
    text(18,y+14,'R'+i,'letter','start');
    for(let k=0;k<w;k++){
      const x=72+k*57;
      if(k<n){
        box(x-21,y,42,27,'j'+(2*k+i));
        travel(wire('M'+x+' '+(y+27)+'v42'),.18+i*2.99+k*.27,1.82+i*2.99+k*.27,k,true);
      }
      box(x-23,y+70,46,29,t=>k<n?(t>=1.82+i*2.99+k*.27?'p'+k:'·'):'×',k<n?'#e6f3ff':'#fff1cd');
    }
  }
  text(147,267,t=>t<6.3?'':tr('值槽位 ','Value slots ')+'4 + '+(group?short:4)+' = '+(group?4+short:8),'letter');
  text(147,291,t=>t<6.3?'':tr('填充 ','Padding ')+(group?0:4-short),'note');
  return 310;
});
