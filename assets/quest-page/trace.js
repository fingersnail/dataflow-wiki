flowPair(({text,box,wire,travel,op,tr},b,a)=>{
  const q=(b?-1:1)*(a?2:1);
  text(147,17,tr('页摘要 ','Page summary ')+'min / max     q = '+q,'letter');
  for(let i=0;i<2;i++){
    const x=74+i*146, vals=i?[-4,1]:[2,5], v=vals[b?0:1];
    text(x,45,'P'+i);
    vals.forEach((z,k)=>box(x-55+55*k,62,55,30,z,t=>t>=1&&z===v?'#ffe4a7':'white'));
    travel(wire('M'+(x+(b?-27:27))+' 92V108H'+x+'V127'),1,2.8,v);
    box(x-52,128,104,30,t=>t>=2.8?q+' × '+v+' = '+q*v:'·');
    const p=wire('M'+x+' 158V180L'+(i?165:129)+' 200');
    if(b===i)travel(p,4,6.3,'P'+i,true);
  }
  op(147,212,20,'max');
  const load=wire('M147 232V269');
  travel(load,6.5,8,'P'+b,true);
  box(51,270,192,31,t=>t<8?'·':tr('读取整页 ','Read page ')+'P'+b+'  ·  K, V','#fff2d7');
  return 316;
});
