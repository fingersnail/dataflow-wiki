flowPair(({text,box,op,wire,travel,tr},sum,a)=>{
  const keys=['a','b',a?'a':'b'], vals=[2,3,a?2:3];
  for(let i=0;i<3;i++){
    const x=46+101*i;
    text(x,20,i===2?tr('重发','Retry'):'P'+i,i===2?'note':'letter');
    box(x-38,38,76,28,keys[i]+' = '+vals[i]);
    const path=wire('M'+x+' 66V88L'+(147+(i-1)*15)+' '+(i===1?118:125),i===2?'control':'data');
    travel(path,.4+i*3,2.45+i*3,sum?vals[i]:keys[i],i===2);
  }
  op(147,137,18,sum?'+':'∪');
  wire('M147 155V193');
  box(76,194,142,31,t=>sum?(t<2.45?0:t<5.45?2:t<8.45?5:5+vals[2]):(t<2.45?'∅':t<5.45?'{a}':'{a, b}'),'#fff0cd');
  text(147,252,t=>t<8.45?'':sum?tr('重发改变总和','Retry changes the sum'):tr('内容未变','Same contents'),'letter');
  return 274;
});
