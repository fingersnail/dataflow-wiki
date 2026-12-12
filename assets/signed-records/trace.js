flowPair(({text,box,op,wire,travel,tr},unique,a)=>{
  const n=1+a, left=2-n;
  for(let i=0;i<2;i++){
    const x=60+174*i;
    text(x,17,i?tr('更新','Change'):tr('旧权重','Old weight'),'letter');
    box(x-43,35,86,29,'k   '+(i?'−'+n:'+2'),i?'#deeffb':'#ffedc7');
    travel(wire('M'+x+' 64V107H'+(i?165:129)),.65,2.98,i?-n:2,!!i);
  }
  op(147,107,17,'+');
  travel(wire('M147 124V159'),3.4,4.9,left);
  box(69,160,156,30,t=>t<4.9?'w':('w = '+left),'#fff4d6');
  text(201,213,unique?'w > 0':'w','note');
  const now=unique?Number(left>0):left, old=unique?1:2;
  travel(wire('M147 190V236'),6.15,8,now);
  box(72,237,150,29,t=>t<8?'·':old+'   →   '+now+'    Δ = '+(now-old));
  return 282;
});
