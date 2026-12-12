flowPair(({tr,text,box,wire,travel},wait,late)=>{
  const start=wait?2:0, arrive=late?10:2;
  const together=wait&&!late, second=together?2:Math.max(start+3,arrive);
  const x=t=>29+t*19;
  text(147,17,tr('B 到达 ','B arrives at ')+arrive+'   ·   '+tr('期限 ','Deadline ')+start,'letter');
  for(let i=0;i<2;i++){
    const y=75+60*i, issue=i?second:start;
    text(11,y,i?'B':'A','letter');
    wire('M29 '+y+'H284','guide');
    const from=i?arrive:0;
    if(issue>from)box(x(from),y-10,(issue-from)*19,20,'','#eee');
    box(x(issue),y-14,57,28,i?'B':'A',t=>t<(i?5:2)?'white':i?'#d6e9fa':'#ffe1a5');
    text(x(from)+4,y-28,'↓','note');
  }
  for(let k of [0,2,3,5,6,10,13])text(x(k),170,k);
  text(147,199,t=>tr('首发 ','First issue ')+(t<2?'·':together?'A + B':'A'),'letter');
  text(147,225,t=>t<5?'·':tr('A 完成 ','A done ')+(start+3)+'    '+tr('全部完成 ','All done ')+(second+3),'note');
  return 246;
});
