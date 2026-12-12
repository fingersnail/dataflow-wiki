flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  [1,3].forEach((v,i)=>{
    const y=i?185:61,first=i===a,s=!b||first?3.2:6.2;
    box(12,y-17,50,34,t=>t<s?v:'·','#f1f7fb');
    box(231,y-17,50,34,after(s+2.45,v),'#fff6df');
    if(!b)travel(wire('M62 '+y+'H231'),s,s+2.45,v,!!i);
    else{
      travel(wire('M62 '+y+'L104 123'),s,s+.8,v,!!i);
      travel(wire('M189 123L231 '+y),s+1.65,s+2.45,v,!!i);
    }
  });
  if(b){
    const w=wire('M104 123H189');
    travel(w,4,4.85,a?3:1,!!a);
    travel(w,7,7.85,a?1:3,!a);
    text(147,95,tr('地址','Address'),'note');
  }
  text(37,20,tr('请求','Request'));
  text(256,20,tr('接收','Receive'));
  text(147,239,t=>tr('已交付 ','Delivered ')+(t<5.65?0:b&&t<8.65?1:2),'live');
  return 260;
});
