flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const x=a?.6:.7,q=b?Math.round(x*4)/4:x,h=b?.75:.72;
  [71,223].forEach((p,i)=>{
    text(p,20,i?tr('阈值','Threshold'):tr('离散输入','Sample'),'letter');
    box(p-41,43,82,28,after(2.5,i?'0.72':x.toFixed(2)));
    travel(wire('M'+p+' 71V127'),3.2,5.6,i?'θ':'x',!!i);
    text(p+39,98,b?(i?'1/16':'1/4'):'=','note');
    box(p-41,127,82,30,after(5.6,(i?h:q).toFixed(2)),'#f1f6fa');
    travel(wire('M'+p+' 157L'+(i?162:132)+' 202'),6.15,7.3,i?'θ':'x',!!i);
  });
  op(147,210,17,'≥');
  travel(wire('M147 227V261'),7.6,8.6,Number(q>=h));
  box(89,261,116,28,after(8.6,'s = '+Number(q>=h)),'#fff1d4');
  return 303;
});
