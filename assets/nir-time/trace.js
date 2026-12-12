flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const d=a?1:.5,k=b?Math.exp(-d):1-d;
  text(147,19,'du/dt = −u / τ','letter');
  box(37,44,220,32,b?'k = exp(−Δt / τ)':'k = 1 − Δt / τ','#f1f6fa');
  text(147,98,'k ≈ '+k.toFixed(4),'note');
  [0,1,2].forEach(i=>{
    const x=49+i*98,y=149+i*36;
    const v=8*k**i;
    box(x-36,y-16,72,32,after(2.4+i*3,v.toFixed(2)),i===2?'#fff1d4':'white');
    text(x,y+38,i?'t = '+d*i+'τ':'t = 0','dim');
    if(i<2){
      const w=wire('M'+(x+36)+' '+y+'h13v36h13');
      travel(w,3.2+i*3,5.4+i*3,'×k',true);
    }
  });
  return 282;
});
