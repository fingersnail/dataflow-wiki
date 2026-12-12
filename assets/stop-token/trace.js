flowPair(({box,text,wire,travel,tr},b,a)=>{
 const seq=[2,'S₁',a?7:4,b?'S₂':'S₁','D'];
 text(147,18,tr('流次序','Stream order'),'letter');
 seq.forEach((v,i)=>{
  const x=34+56*i, flag=typeof v==='string', end=1.35+1.56*i;
  box(x-22,38,44,30,v,flag?'#e4f2ff':'#ffe1ad');
  travel(wire('M'+x+' 68V111',flag?'control':'data'),end-1.25,end,v,flag);
  box(x-22,112,44,27,t=>t>=end?v:'·');
 });
 if(b)wire('M12 150V164H224V150','guide');
 else{wire('M12 150V164H111V150','guide');wire('M124 150V164H224V150','guide');}
 text(118,184,t=>t<6?'':b?tr('一个二阶张量','One rank-2 tensor'):tr('两个一阶张量','Two rank-1 tensors'),'letter');
 text(147,209,t=>t<7.6?'':tr('D · 流结束','D · End of stream'),'note');
 return 229;
});
