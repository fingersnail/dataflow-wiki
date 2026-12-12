flowPair(({box,text,wire,travel,tr}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const end=3+a,start=b?1:end,second=b?end:end+1;
  const pos=t=>58+t*36;
  for(let i=0;i<=6;i++){
    text(pos(i),21,i,'dim');
    wire('M'+pos(i)+' 38V238','guide');
  }
  const bars=[[0,1],[start,start+1],[1,end],[second,second+1]];
  bars.forEach(([s,e],i)=>{
    const y=44+55*i;
    text(24,y+11,['A₁','A₂','B₁','B₂'][i],'letter');
    box(pos(s),y,pos(e)-pos(s),22,'',after([2.3,b?4.1:7,5.4,8.6][i],i%2?'#ffe3a6':'#d7eaf7','white'));
  });
  if(!b) {
    wire('M94 77H'+pos(end),'control',t=>t>=2.3);
    wire('M'+pos(end)+' 187H'+pos(second),'control',t=>t>=5.4);
    text((94+pos(end))/2,52,t=>t>=2.3?tr('等 B','Wait B'):'','note');
  }
  travel(wire('M'+pos(start)+(b?' 66':' 77')+'V99'),b?2.45:5.55,b?2.95:6.35,'A');
  travel(wire('M'+pos(second)+(b?' 176':' 187')+'V209'),b?5.5:7.2,b?5.95:8,'B',true);
  text(147,259,after(b?4.1:7,tr('A 完成于 ','A finishes at ')+(start+1)),'live');
  text(147,285,after(8.6,tr('B 完成于 ','B finishes at ')+(second+1)),'note');
  return 305;
});
