flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const m=a?1:2,lo=a?5:2,hi=a?2:5;
  if(!b){
    [3,m].forEach((n,j)=>{
      const y=79+86*j;
      box(11,y-16,62,32,n+' = '+n.toString(2).padStart(2,'0')+'₂');
      for(let k=0;k<2;k++){
        const bit=(n>>k)&1;
        travel(wire('M73 '+(y-8+16*k)+'H175'),.25+k*3,1.55+k*3,bit,!!k);
      }
      box(175,y-16,51,32,'× '+(j+2));
      text(255,y,t=>t<1.6?'·':t<4.6?(n&1)*(j+2):(n>>1)*(j+2),'live');
    });
    text(120,22,tr('上线路低位 · 下线路高位','Upper path low · lower path high'),'note');
    text(147,218,after(2.5,tr('低位列和 ','Low sum ')+lo));
    text(147,247,after(5.5,tr('高位列和 ','High sum ')+hi));
  }else{
    [lo,hi].forEach((v,j)=>{
      const x=69+156*j;
      text(x,23,j?tr('高位','High bit'):tr('低位','Low bit'),'letter');
      box(x-34,51,68,28,after(2.5+j*3,v));
      text(x+31,106,j?'×2':'×1','note');
      travel(wire('M'+x+' 79V134'),6.15,6.9,v);
      box(x-34,134,68,28,after(6.9,v*(j+1)));
      travel(wire('M'+x+' 162L'+(j?162:132)+' 207'),7.1,8.1,v*(j+1));
    });
    op(147,215,17,'+');
    text(147,260,after(8.55,lo+' + '+2*hi+' = '+(lo+2*hi)),'live');
  }
  return 286;
});
