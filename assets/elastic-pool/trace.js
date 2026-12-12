flowPair(({box,text,wire,travel,tr},b,a)=>{
  const dest=b?230:148;
  text(147,18,tr('空闲链表','Free list'),'letter');
  box(103,34,88,28,t=>b||t>4?'∅':'P2','#edf5fc');
  text(10,94,'X','letter','start');
  text(10,153,'Y','letter','start');
  box(33,80,63,28,'P0','#ffe8b8');box(33,139,63,28,'P1','#e7f0fa');
  if(b) box(118,139,61,28,'P2','#e7f0fa');
  if(b) wire('M96 153H117');
  wire('M96 94H'+(dest-32));
  box(dest-31,80,62,28,t=>t>=6?(b?'DRAM':'P2'):'·',t=>t>=6?'#ffe8b8':'white');
  if(!b)travel(wire('M147 62V79','control'),4,6,'P2',true);
  const path=wire('M246 208H277V94H'+(dest+32));
  travel(path,4.4,7.8,a?9:7);
  box(160,194,85,28,t=>t<4.4?'X ← '+(a?9:7):'·');
  text(147,249,t=>t>=7.8?'X   P0 → '+(b?'DRAM':'P2')+'    ['+(a?9:7)+']':'X   P0','letter');
  return 267;
});
