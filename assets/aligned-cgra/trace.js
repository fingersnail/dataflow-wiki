flowPair(({text,box,op,travel,wire,tr},join,a)=>{
  const x=a?5:3, y=x+1;
  text(147,17,'x = '+x,'letter');
  box(13,42,268,195,'','#f7f9fb');
  const ports=[61,233], top=join?97:193, bot=join?193:97;
  for(let i=0;i<2;i++){
    const h=ports[i], val=i?x-1:2*x;
    op(h,top,22,i?'−1':'×2');
    const route=join?'M'+h+' 119L'+(i?165:129)+' 174':'M'+(i?165:129)+' 116L'+h+' 170';
    travel(wire(route),3.12,6.58,join?val:y);
    if(join)text(h+33,97,t=>t>=2.5&&t<3.12?val:'','live');
    if(join)travel(wire('M'+h+' 16V74'),.45,2.44,x,true);
    else travel(wire('M'+h+' 215V260'),6.8,8.44,i?y-1:y*2);
    if(!join)text(h,277,t=>t>=8.44?(i?y-1:y*2):'·','live');
  }
  op(147,bot,23,join?'+':'+1');
  if(!join)text(147,136,t=>t>=2.5&&t<3.12?y:'','live');
  if(join){
    travel(wire('M147 216V260'),6.8,8.44,3*x-1);
    text(147,277,t=>t>=8.44?3*x-1:'·','live');
  }else travel(wire('M147 30V73'),.45,2.44,x,true);
  return 294;
});
