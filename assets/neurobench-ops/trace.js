flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const x=a?[0,1,0]:[1,0,1], w=[[2,0,4],[3,5,0]];
  let count=0;
  text(147,17,tr('输入脉冲','Input spikes'),'letter');
  x.forEach((v,j)=>{
    const p=80+j*73;
    box(p-22,40,44,30,after(2.45,v));
    if(!b||v)travel(wire('M'+p+' 70V117'),3.15,4.65,v,true);
    w.forEach((row,i)=>{
      const live=!b||v&&row[j];
      if(live)count++;
      box(p-25,117+i*50,50,38,row[j],after(5.2,live?'#ffe6ac':'#eef1f5','white'));
    });
  });
  text(25,136,'A');text(25,186,'B');
  text(147,237,after(8.4,(b?'Eff_ACs = ':'Dense = ')+count),'live');
  text(147,265,tr('黄色格参与计数','Amber cells count'),'dim');
  return 284;
});
