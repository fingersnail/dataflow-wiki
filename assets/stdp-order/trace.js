flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const d=a?2:1,z=a?1:2;
  const x=68+72*d;
  [tr('突触前','Pre'),tr('突触后','Post')].forEach((s,i)=>{
    const y=42+i*48;
    text(6,y,s,'','start');
    wire('M60 '+y+'H267','guide');
    const p=i===b?68:x;
    box(p-3,y-13,6,26,'',after(i===b?1:6.25,'#324b5b','white'));
  });
  text(68,119,'t0');
  text(x,119,'t'+d);
  text(147,151,b?tr('突触后迹','Post-trace'):tr('突触前迹','Pre-trace'),'letter');
  box(27,175,50,28,after(1,4));
  travel(wire('M77 189H212'),3.25,5.65,4,true);
  text(145,173,'× ½'+(a?'²':''),'note');
  box(212,175,50,28,after(5.65,z));
  travel(wire('M237 203V244H216'),6.5,8.4,z);
  box(58,228,158,32,after(8.4,'5 '+(b?'−':'+')+' '+z+' = '+(b?5-z:5+z),'w = 5'),'#fff6df');
  return 280;
});
