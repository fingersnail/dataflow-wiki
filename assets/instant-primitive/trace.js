flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const n=a?4:7;
  if(!b){
    box(6,10,282,235,'','#f4f8fa');
    text(147,29,tr('步组 · 同一步触发','Step group · common trigger'),'letter');
    box(104,49,86,26,tr('步触发','Step'));
    [78,216].forEach((x,i)=>{
      const s=i?5.1:2.1;
      box(x-59,119,118,110);
      travel(wire('M147 75L'+x+' 119','control'),.4,1.7,'S',true);
      text(x,136,tr('相位组 ','Phase group ')+(i?'B':'A'),'note');
      text(x,163,after(s,'φ1','·'));
      [x-26,x+26].forEach((p,j)=>{
        travel(wire('M'+x+' 174L'+p+' 195','control'),s,s+.8,'1',true);
        box(p-20,195,40,24,after(s+.8,'C'+(2*i+j)));
      });
    });
    text(147,272,tr('示例 · A 先于 B 开始相位','Example · A starts before B'),'dim');
  } else {
    box(8,15,87,34,tr('发送组','Sender'));
    box(183,15,101,34,tr('路由器','Router'));
    travel(wire('M95 32H183'),.25,1.4,n);
    travel(wire('M234 49V116'),1.55,2.6,n);
    text(170,96,tr('即时队列','Instant queue'),'note');
    [0,1,2].forEach(i=>box(210-51*i,116,48,28,t=>!i&&t>=2.6&&t<6.25?n:'·',i?'white':'#fff6df'));
    travel(wire('M183 40H152V70H51V49','control'),3.2,5.5,'✓',true);
    text(51,93,after(5.5,'ACK',''),'note');
    travel(wire('M234 144V193'),6.25,7.35,n);
    box(182,193,104,30,tr('控制器','Controller'));
    box(9,193,106,30,tr('周期序列','Periodic list'));
    wire('M115 208H182','control');
    travel(wire('M234 223V259'),7.55,8.6,n);
    box(182,259,104,28,after(8.6,tr('执行 ','Run ')+n),'#eaf3fb');
  }
  return 305;
});
