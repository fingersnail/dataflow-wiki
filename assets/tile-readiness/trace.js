flowPair(({box,text,wire,travel,tr,op},b,a)=>{
  const n=a?3:2, ok=!b;
  text(147,18,t=>ok&&t>=3.2&&t<8?tr('阵列处理中','Array busy'):ok&&t>=8?tr('写完两行','Two rows written'):tr('输出余量 2 · 阵列空闲','Two free outputs · array idle'),'letter');
  wire('M147 30V40H69V54','control');wire('M147 40H222V54','control');
  box(5,55,134,104,'','#f6f9fc');box(155,55,134,104,'','#fff8e8');
  text(72,71,tr('触发字段','Firing'),'letter');text(222,71,tr('地址范围','Ranges'),'letter');
  text(72,96,t=>'count = '+(t<1?0:ok&&t>=3.2?n-2:n));
  text(72,120,t=>t<2?'W …':b?tr('W 未写完','W pending'):'W ✓','note');
  text(72,143,'MM → Y');
  box(164,86,116,28,t=>t<1?'·':ok&&t>=3.2?(n===3?'0x42 × 1':'∅'):'0x40 × '+n);
  text(222,137,t=>t<1?'·':ok&&t>=3.2?(n===3?tr('下次 0x42','Next 0x42'):tr('已取完','Drained')):tr('下次 0x40','Next 0x40'));
  wire('M72 159V208H123','control');
  const read=wire('M222 159V208H171');
  if(ok) { travel(read,3.2,4.4,'x₀');travel(read,4.6,5.8,'x₁'); }
  op(147,208,23,'MM');
  const write=wire('M147 231V262');
  if(ok) travel(write,6.4,8,'Y');
  text(147,280,t=>!ok?tr('等 W · 保留 ','Wait for W · retained ')+n:t<3.2?'Y ·':t<8?tr('占用两块 0x40、0x41','In use 0x40, 0x41'):'Y[0], Y[1]','letter');
  text(147,305,t=>ok&&t>=3.2&&t<8?tr('计算第 0、1 行 · 待发 ','Rows 0, 1 · pending ')+(n-2):'','note');
  return 321;
});
