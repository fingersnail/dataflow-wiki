flowPair(({text,wire,travel,box,op,tr},skip,a)=>{
  const s=a?9:7, addr=skip?'B':'A';
  box(8,16,116,31,'store A ← '+s);
  box(170,16,116,31,'load '+addr);
  travel(wire('M89 47L133 83'),.38,1.8,'A',true);
  travel(wire('M204 47L161 83'),.38,1.8,addr,true);
  op(147,99,20,'=');
  travel(wire('M147 119V157','control'),2.08,3.35,skip?'≠':'=',true);
  travel(wire('M38 47V174H86','control'),4.47,6.82,'✓',true);
  text(54,138,tr('完成','Done'),'note','start');
  box(87,158,120,32,skip?'skip':'seq','#e6f2fc');
  const permit=wire('M207 174H253V221','control');
  travel(permit,skip?3.4:6.88,skip?4.77:7.76,'✓',true);
  box(183,222,103,31,t=>t<(skip?4.8:7.8)?'·':addr+' = '+(skip?3:s),'#fff0cb');
  text(88,238,t=>t<6.84?'':tr('写完 A = ','Stored A = ')+s,'letter');
  text(147,277,t=>t<6.84?'':skip?tr('吸收迟到的完成令牌','Absorb the late token'):tr('完成令牌放行读','Completion releases load'),'note');
  return 296;
});
