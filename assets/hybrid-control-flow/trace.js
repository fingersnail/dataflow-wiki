flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const go=b&&!a?7.35:4.25;
  [52,242].forEach((x,i)=>{
    op(x,26,15,i+2);
    const s=i?3.1:0.3;
    travel(wire('M'+x+' 41V86'),s,s+1,i+2);
    box(x-21,86,42,28,t=>t<s+1||t>=go?'·':i+2);
    travel(wire('M'+x+' 114L'+(i?160:134)+' 167'),go,go+.6,i+2);
  });
  if (b) {
    box(107,12,80,28,tr('阶段','Phase'),'#eaf5fc');
    travel(wire('M147 40V86','control'),a?.3:6.15,a?1.3:7.15,'✓',true);
    box(125,86,44,28,t=>t<(a?1.3:7.15)||t>=go?'·':'✓');
    wire('M147 114V156','control');
  }
  op(147,174,17,'+');
  travel(wire('M147 191V236'),go+.7,go+1.5,5);
  box(119,236,56,26,after(go+1.5,5),'#fff6df');
  text(147,284,after(go+1.5,tr('输出 5','Output 5'),tr('等待','Waiting')),'live');
  return 300;
});
