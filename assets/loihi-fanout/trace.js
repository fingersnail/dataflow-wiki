flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const w=a?'−1':3;
  box(66,10,162,53,'','#eef5fa');
  text(147,25,tr('源核 · 发放','Source · spike'),'letter');
  text(147,46,b?'AXON → A, B':'AXON → A');
  for(let j=0;j<=b;j++){
    const x=b?76+j*142:147;
    box(b?11+j*142:11,119,b?130:272,151,'','#f8f9fa');
    travel(wire('M147 63L'+x+' 119'),.3,2.55,j?9:4,true);
    text(x,136,after(2.55,j?'B · axon 9':'A · axon 4'));
    box(x-57,155,114,28,after(5.25,b?(j?'v : '+w:'u : 2'):'u : 2, v : '+w),'#fff3cf');
  }
  [76,218].forEach((x,i)=>{
    const z=i?w:2;
    travel(wire('M'+(b?x:i?176:118)+' 183L'+x+' 224'),6.3,8.35,z);
    box(x-46,224,92,28,after(8.35,(i?'v ← ':'u ← ')+z));
  });
  text(147,292,after(8.35,tr('消息数 ','Messages ')+(1+b)+tr(' · 突触数 2',' · Synapses 2')),'live');
  return 313;
});
