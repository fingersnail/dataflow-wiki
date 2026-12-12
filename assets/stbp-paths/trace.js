flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  if(!b){
    box(18,80,82,38,'u(t)');
    box(192,80,85,38,'u(t+1)');
    wire('M100 99H192');
    text(147,71,'× 0.5','dim');
    text(234,42,after(2.4,'g = 6'),'live');
    const r=wire('M234 118V194H59V118','control');
    travel(r,3.25,5.65,6,true);
    text(147,219,after(5.65,'6 × 0.5 = 3'),'note');
    text(59,42,after(5.65,'+3'),'live');
  }else{
    [65,229].forEach((x,i)=>{
      text(x,24,i?tr('下一拍','Next tick'):tr('下游脉冲梯度','Spike gradient'),'letter');
      box(x-36,49,72,28,after(2.4,i?6:2));
      const v=i?3:a?0:2;
      travel(wire('M'+x+' 77V139','control'),3.25,5.65,i?6:2,true);
      text(x+(i?-41:37),109,'× '+(i?.5:1-a),'note');
      box(x-30,139,60,28,after(5.65,v));
      travel(wire('M'+x+' 167L'+(i?162:132)+' 212'),6.25,8,v);
    });
    op(147,219,17,'+');
    text(147,257,after(8.4,'g(t) = '+(a?3:5)),'live');
  }
  return 280;
});
