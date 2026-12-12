flowPair(({text,box,wire,travel,tr},ring,a)=>{
  const values=[2,4,a?12:9], loc=[[147,23],[228,160],[66,160]];
  const paths=['M181 88L211 158','M177 193H118','M83 160L113 90'];
  const step=t=>!ring?0:t<5.72?0:t<8.52?1:2;
  loc.forEach(([x,y],i)=>{
    box(x-50,y,100,65,'','#f2f6f9');
    text(x,y+16,'Q'+i,'letter');
    text(x,y+43,t=>{
      const k=(i+3-step(t))%3;
      return 'KV'+k+' · '+values[k];
    },'note');
  });
  if(ring)paths.forEach((path,i)=>{
    const p=wire(path);
    travel(p,3.2,5.72,i,true);
    travel(p,6.2,8.52,(i+2)%3,true);
  });
  text(147,125,tr('固定 Q','Fixed Q'),'letter');
  text(147,252,t=>tr('Q₀ 已读 ','Q₀ reads ')+[2,values[2],4].slice(0,1+step(t)).join('  →  '));
  text(147,281,t=>{
    const n=step(t)+1,s=n===1?2:n===2?2+values[2]:6+values[2];
    return s+' ÷ '+n+' = '+s/n;
  },'live');
  return 301;
});
