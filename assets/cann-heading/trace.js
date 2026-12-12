flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const theta=a?280:350, angles=[0,90,180,270];
  const dist=angles.map(x=>Math.min(Math.abs(x-theta),360-Math.abs(x-theta)));
  if(!b){
    wire('M147 55 A91 91 0 1 1 146.99 55','guide');
    const rad=theta*Math.PI/180,x=147+91*Math.sin(rad),y=146-91*Math.cos(rad);
    const edge=wire('M147 146L'+x+' '+y);
    travel(edge,.35,2.6,'θ');
    text(147,168,after(2.6,theta+'°'),'live');
    [[147,25],[255,146],[147,266],[39,146]].forEach(([u,v],i)=>{
      text(u,v-9,angles[i]+'°','letter');
      text(u,v+10,after(5.5,dist[i]+'°',''),'note');
    });
    text(147,304,tr('蓝字 · 最短角距离','Blue · shortest angle'),'note');
  } else {
    text(147,18,'r = exp(−d² / (2σ²))','letter');
    text(147,44,'σ = 45°','dim');
    angles.forEach((n,i)=>{
      const y=82+i*53, r=Math.exp(-.5*(dist[i]/45)**2);
      text(28,y,n+'°');
      text(76,y,after(5.5,dist[i]+'°'),'note');
      wire('M107 '+y+'H237','guide');
      for(let j=0;j<26;j++) box(107+j*5,y-9,4,18,'',t=>j<Math.round(26*r)&&t>=6.25+j*.08?'#efbe74':'white');
      text(265,y,after(8.5,r.toFixed(2)),'live');
    });
    text(147,299,after(8.5,tr('最强响应 ','Peak at ')+(a?270:0)+'°',''),'letter');
  }
  return 322;
});
