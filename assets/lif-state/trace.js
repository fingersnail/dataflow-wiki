flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const k=b?1:.5;
  let u=0;
  [tr('输入','Input'),tr('比较前','Before'),tr('脉冲','Spike'),tr('保留','State')].forEach((n,i)=>text(33+76*i,20,n,'letter'));
  [4,a?4:2,1].forEach((v,i)=>{
    const y=58+i*86,s=3*i,z=u*k+v,spike=Number(z>=6);
    u=spike?0:z;
    [v,z,spike,u].forEach((val,j)=>{
      box(12+76*j,y-14,42,28,after(s+.2+j*.8,val),spike&&j===2?'#ffedc4':'white');
      if(j<3)travel(wire('M'+(54+76*j)+' '+y+'h34'),s+.3+j*.8,s+1+j*.8,j===2?u:val,!!j);
    });
    if(i<2){
      const p=wire('M261 '+(y+14)+'v30H109v28','control');
      travel(p,s+3.1,s+3.95,u*k,true);
      text(56,y+44,'× '+k,'note');
    }
  });
  text(147,279,tr('阈值 6 · 复位到 0','Threshold 6 · reset to 0'),'dim');
  return 296;
});
