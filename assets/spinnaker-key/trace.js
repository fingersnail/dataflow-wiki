flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const key=a?'1001':'1011',both=a||b;
  box(8,9,278,196,'','#f5f8fb');
  text(20,27,tr('片上路由器','Chip router'),'letter','start');
  box(101,42,92,28,after(2.35,key));
  travel(wire('M147 13V42'),.35,2.35,'K',true);
  wire('M147 70V97','control');
  [b,1-b].forEach((broad,i)=>{
    const y=97+i*37;
    box(22,y,250,30,'',after(5.45,i===Number(!b&&a)?'#ffefc8':'white','white'));
    text(39,y+15,i+1,'dim');
    text(90,y+15,broad?'10**':'1011','letter');
    text(201,y+15,broad?'C0 + L2':'C0');
  });
  text(147,186,after(5.45,both?'C0 + L2':'C0'),'live');
  [75,219].forEach((x,i)=>{
    const active=!i||both;
    const path=wire('M147 205L'+x+' 250',active?'data':'guide');
    if(active)travel(path,6.25,8.4,'K');
    box(x-60,250,120,29,after(8.4,active?key:'∅'));
    text(x,299,i?tr('邻片 · L2','Link L2'):tr('本地核 C0','Local core C0'),'note');
  });
  return 319;
});
