flowPair(({box,text,wire,travel,tr}, b, a) => {
  const after = (s, v) => t => t >= s ? v : '·';
  let last=0, count=0;
  text(88,16,tr('发送端 · 初始参考 0','Sender · initial ref. 0'),'letter');
  text(250,16,tr('接收端','Receiver'),'letter');
  wire('M201 4V284','guide');
  [tr('输入','Value'),tr('候选差','Delta'),tr('发送','Sent'),tr('累加','Sum')].forEach((v,j)=>text([27,90,153,250][j],45,v,'dim'));
  [4,5,a?6:2].forEach((x,i)=>{
    const y=78+80*i,s=i*3,d=x-last,go=Math.abs(d)>b;
    if(go){last=x;count++;}
    const ref=last;
    [x,d,go?d:'∅',ref].forEach((v,j)=>{
      box([7,70,133,230][j],y-13,40,26,after(s+.2+j*.8,v),j===2&&go?'#fff0d0':'white');
      if(j<2)travel(wire('M'+(47+63*j)+' '+y+'h23'),s+.27+.8*j,s+1+.8*j,v);
    });
    if(go)travel(wire('M173 '+y+'H230'),s+1.9,s+2.6,d,true);
    text(153,y+33,after(s+2.35,tr('参考 ','Ref. ')+ref),'note');
    if(i<2)wire('M119 '+(y+33)+'H90V'+(y+67),'control');
  });
  text(147,300,after(8.75,tr('传输次数 ','Transmissions ')+count),'live');
  return 318;
});
