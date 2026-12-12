flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const n=a?4:7;
  box(90,9,114,48,'','#f2f6fa');
  text(147,22,tr('源核 S','Source S'),'letter');
  text(147,43,'x = '+n);
  [57,237].forEach((x,i)=>{
    const end=i?5.6:2.5;
    text(x+(i?17:-17),98,'C'+i,'letter');
    box(x-34,114,68,32,after(end,n),'#fff6df');
    const path=!i?'M117 57L67 89V114':b?'M91 130H203':'M177 57L227 89V114';
    travel(wire(path),i?3.3:.4,end,n,i);
    travel(wire('M'+x+' 146V179'),6.1,6.95,n);
    op(x,197,17,i?'×2':'+1');
    travel(wire('M'+x+' 214V244'),7.3,8.55,i?2*n:n+1);
    box(x-28,244,56,28,after(8.55,i?2*n:n+1));
  });
  text(147,174,tr('源端发送','S sends'),'dim');
  text(147,198,t=>t<.4?0:t<3.3||b?1:2,'live');
  text(147,292,b?'S → C0 → C1':'S → C0, S → C1','note');
  return 308;
});
