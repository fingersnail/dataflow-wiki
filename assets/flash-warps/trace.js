flowPair(({text,box,wire,travel,op,tr},byQ,a)=>{
  const v=a?12:8;
  const term=[[1,.75*v],[2,.5*v]];
  const out=term.map(r=>r[0]+r[1]);
  text(147,16,'V = [4, '+v+']    ·    '+(byQ?tr('共用 K、V','Shared K, V'):tr('共用 Q','Shared Q')),'letter');
  for(let i=0;i<2;i++){
    const h=73+148*i;
    box(h-63,40,126,147,'','#f4f7fa');
    text(h,58,'Warp '+i,'letter');
    text(h,81,byQ?'Q'+i+' × Kᵀ':'Q × K'+i+'ᵀ','note');
    text(h,103,tr('归一化权重','Softmax weights'),'dim');
    text(h,146,tr('乘 V 后的贡献','Weights × V'),'note');
    text(h,123,byQ?(i?'[½, ½]':'[¼, ¾]'):(i?'[¾, ½]':'[¼, ½]'),'dim');
    text(h,169,t=>t<3.5?'·':byQ?term[i].join(' + '):'['+term[0][i]+', '+term[1][i]+']');
    if(byQ)travel(wire('M'+h+' 187V286'),6.1,8.39,out[i]);
    else{
      travel(wire('M'+h+' 187L'+(i?162:132)+' 215'),4,5.55,'W'+i,true);
      travel(wire('M'+(i?162:132)+' 241L'+h+' 286'),6.4,8.39,out[i]);
    }
    box(h-52,287,104,29,t=>t>=8.39?'O'+i+' = '+out[i]:'·','#fff0cc');
  }
  if(!byQ)op(147,228,19,'+');
  else text(147,231,tr('各自归约','Local sums'),'note');
  return 336;
});
