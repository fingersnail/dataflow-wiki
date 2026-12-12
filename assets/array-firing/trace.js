flowPair(({box,wire,travel,text,tr},b,a)=>{
  const first=a?2:1;
  const active=b?4:first;
  text(147,18,tr('候选行与权重','Candidate rows and weights'),'letter');
  for(let i=0;i<4;i++){
    const x=42+i*69, group=i<first?'A':'B';
    box(x-27,38,54,28,group+(i<first?i+1:i-first+1),i<first?'#ffe6b2':'#e2eff9');
    text(x,84,'W');
    const path=wire('M'+x+' 97V133');
    if(i<active)travel(path,3.4,5.95,i+1,i>=first);
    for(let j=0;j<3;j++){
      box(x-23,135+j*24,46,24,t=>t>=5.95+j*.5&&i<active?(i+1)*(j+1):'·',t=>t>=5.95+j*.5&&i<active?(i<first?'#ffe6b2':'#e2eff9'):'white');
    }
  }
  text(147,232,t=>tr('占用行数 ','Rows used ')+(t<5.95?0:active)+' / 4','letter');
  text(147,259,t=>t<5.95?'[1, 2, 3]':tr('剩余 ','Remaining ')+(4-active),'note');
  return 276;
});
