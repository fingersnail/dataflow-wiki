flowPair(({box,text,wire,travel,op,tr},b,a)=>{
  const n=a?4:3;
  text(147,17,tr('待分派的行','Rows to assign'),'letter');
  for(let i=0;i<n;i++){
    const x=69+i*52;
    box(x-19,35,38,28,i+1,'#fff2d2');
    wire('M'+x+' 63V78');
  }
  box(22,79,250,32,b?tr('每次轮到下一个核','Rotate after each row'):tr('固定到核 0','Bind to core 0'),'#e6f1fb');
  for(let c=0;c<2;c++){
    const x=76+142*c;
    const path=wire('M'+x+' 111V162');
    text(x+26,138,'C'+c,'letter');
    const rows=Array.from({length:n},(_,i)=>i).filter(i=>(b?i%2:0)===c);
    rows.forEach((i,k)=>travel(path,.45+i*2,2.1+i*2,i+1));
    for(let k=0;k<4;k++) {
      const when=2.1+rows[k]*2;
      box(x-62+31*k,163,31,28,t=>t>=when?rows[k]+1:'·',t=>t>=when?'#ffe2a0':'white');
    }
    text(x,213,t=>tr('分得 ','Assigned ')+rows.filter(i=>t>=2.1+2*i).length,'note');
  }
  text(147,245,tr('C0 首次触发 · 容量 2','First C0 firing · limit 2'),'letter');
  text(147,269,t=>t<4.4?'·':tr('时刻 4.4 发射 ','At 4.4 issue ')+(b?'[1]':'[1, 2]'),'note');
  return 285;
});
