flowPair(({text,box,wire,travel,tr},dynamic,a)=>{
 const n=a?7:5;
 text(147,18,tr('输入词元','Tokens'),'letter');
 for(let i=0;i<8;i++){
  const x=28+i*34,tx=66+i%4*54,y=i<4?113:193;
  if(i>=n&&dynamic)continue;
  const start=i<4?.5:3.05+(i-4)*.95, end=i<4?2.85:start+.89;
  if(i<n){
    box(x-13,36,26,26,i+1);
    travel(wire(i<4?'M'+x+' 62V76L'+tx+' 97':'M'+x+' 62V71H267V155H'+tx+'V177'),start,end,i+1);
  }
  box(tx-24,y-15,48,30,t=>i>=n?'×':t>=end?i+1:'·',i>=n?'#eceff2':'#ffe5b0');
 }
 text(147,237,tr('填充数 ','Padding ')+(dynamic?0:8-n),'note');
 return 258;
});
