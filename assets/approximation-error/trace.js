flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const x=a?2.1:2.4, y=b?(a?'4.4':'5.6'):'4', err=b?(a?'0.01':'0.16'):(a?'0.41':'1.76');
  box(110,8,74,26,'x = '+x);
  [72,222].forEach((p,i)=>{
    travel(wire('M147 34L'+p+' 77'),.4,2,x,true);
    box(p-52,77,104,26,after(2,i&&!b?'2':x));
    text(p+35,122,i&&b?'4x − 4':'x²','note');
    travel(wire('M'+p+' 103V159'),3.3,5.4,i&&b?'≈':'²');
    box(p-52,159,104,26,after(5.4,i?y:(a?'4.41':'5.76')));
    travel(wire('M'+p+' 185L'+(i?176:118)+' 226'),6.2,7.9,i?'y′':'y');
  });
  box(83,226,128,30,after(7.9,'|Δ| = '+err),'#fff6df');
  text(147,276,after(7.9,Number(err)<=.2?'≤ 0.2':'&gt; 0.2',''),'live');
  return 294;
});
