flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const total=a?5:7;
  text(147,18,tr('通道权重  2   3   5','Channel weights  2   3   5'),'letter');
  [64,230].forEach((x,i)=>{
    box(x-46,43,92,30,after(2.35,i?a?'B · 001':'B · 101':'A · 110'));
    if(b){
      travel(wire('M'+x+' 73L'+(i?182:112)+' 116','control'),3.25,4.85,i?'B':'A',true);
      wire('M'+x+' 73V191');
      if(!a)travel(wire('M'+(i?181:113)+' 146L'+x+' 191'),6.2,7.2,2);
    }else{
      travel(wire('M'+x+' 73V118'),3.25,4.85,i?'B':'A',true);
      box(x-43,118,86,28,after(5,i?a?'5':'2 + 5':'2 + 3'));
      travel(wire('M'+x+' 146V191'),6.35,7.35,i?total:5);
    }
    box(x-44,191,88,28,after(7.4,b?(i?a?'5':'2 + 5':'2 + 3'):i?total:5));
    text(x,244,after(8.45,(i?'B = ':'A = ')+(i?total:5)),'live');
  });
  if(b)box(88,116,118,30,after(5,a?'000 → ∅':'100 → 2'),'#ffefc8');
  text(147,275,after(8.45,tr('权重项 ','Weight terms ')+(a||b?3:4)),'note');
  return 294;
});
