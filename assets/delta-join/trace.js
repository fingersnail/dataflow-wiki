flowPair(({text,box,wire,travel,tr},full,a)=>{
  const b=1+a;
  text(85,18,tr('右侧','Right'),'dim');
  for(let j=0;j<2+a;j++){
    const x=113+j*48;
    text(x,42,j?'R+'+j:'R₀',j?'note':'letter');
    wire('M'+x+' 54V197','guide');
  }
  for(let i=0;i<3;i++){
    const y=80+i*46;
    text(36,y,i===2?'L+1':'L'+(i+1),i===2?'note':'letter');
    wire('M62 '+y+'H'+(132+b*48),'guide');
    for(let k=0;k<=b;k++){
      const old=i<2&&!k, cross=i===2&&k>0;
      box(98+k*48,y-14,30,28,t=>old?'·':cross&&!full?'×':t>=(cross?5.2:2.6)?'1':'',t=>old||cross&&!full?'#f3f5f7':cross?'#dceefa':'#ffebbd');
    }
  }
  const count=1+2*b+(full?b:0);
  text(147,219,t=>t<5.2?'':'1 + '+2*b+(full?' + '+b:'')+' = '+count,'letter');
  travel(wire('M147 230V262'),6.1,7.9,count);
  text(147,282,t=>t<7.9?'·':tr('累计配对 ','Total pairs ')+(2+count),'live');
  return 300;
});
