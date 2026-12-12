flowPair(({box,text,wire,travel,tr},b,a)=>{
 const n=a?6:4, cut=b?1:n/2;
 text(147,18,tr('数据块','Tiles'),'letter');
 for(let i=0;i<n;i++){
  const x=23+i*42, row=i<cut?0:1, k=row?i-cut:i;
  const tx=28+43*k, y=125+row*80;
  box(x-17,34,34,27,i+1);
  const end=1.8+i*1.12;
  const path=row?'M'+x+' 61V73H275V176H'+tx+'V189':'M'+x+' 61V88H'+tx+'V109';
  travel(wire(path),end-1.1,end,i+1);
  box(tx-17,y-15,34,30,t=>t>=end?i+1:'·',row?'#fff1d5':'#e0eefc');
 }
 text(253,125,'S₁','note');text(253,205,'S₂','note');
 text(147,247,tr('行长 ','Lengths ')+cut+'  ·  '+(n-cut),'letter');
 return 265;
});
