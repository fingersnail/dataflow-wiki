flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const k=b?.75:.5, x=[16,a?4:0,0], u=[16,16*k+x[1],(16*k+x[1])*k];
  text(40,16,'x(t)','note');
  text(145,16,'u(t)','letter');
  text(235,16,tr('状态','State'),'dim');
  u.forEach((v,i)=>{
    const y=56+98*i, s=3*i+.25;
    box(14,y-14,52,28,x[i]);
    travel(wire('M66 '+y+'H128'),s,s+1.1,x[i],true);
    op(145,y,16,'+');
    travel(wire('M161 '+y+'H209'),s+1.3,s+2.45,v);
    box(209,y-14,52,28,after(s+2.45,v),'#fff6df');
    if(i<2){
      const q=wire('M235 '+(y+14)+'v35H145v33','control');
      travel(q,s+3,s+4.1,v*k,true);
      text(75,y+49,after(s+4.1,'× '+k+' → '+v*k,'× '+k),'note');
    }
  });
  text(147,296,after(8.7,'u(3) = '+u[2],''),'live');
  return 314;
});
