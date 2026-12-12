flowPair(({tr,box,text,wire,op,travel},near,alt)=>{
  const delta=alt?9:6, sum=12+delta, y=near?106:230;
  text(8,16,'DRAM','letter','start');
  text(285,16,tr('存储体 0','Bank 0'),'dim','end');
  for(let i=0;i<8;i++) box(11+34*i,30,34,30,i===3?t=>t>=8.5?sum:12:'',
    i===3?'#ffe4a9':i%2?'#eff2f6':'#f7f9fb');
  wire('M3 153H291','guide');
  text(8,169,tr('逻辑层','Logic'),'letter','start');
  text(286,169,'TSV','note','end');
  for(const x of near?[227]:[71,157]) box(x-7,134,14,38,'','#e1eff9');
  if (near) {
    travel(wire('M120 61V73H39V91'),.6,2.3,12);
    box(16,92,46,28,t=>t>=2.3&&t<4.35?12:'·','#fff1cb');
    text(39,134,tr('锁存器','Latch'));
    travel(wire('M62 106H94'),4.35,5,12);
  } else {
    travel(wire('M120 61V73H71V230H94'),.6,5,12);
  }
  const incoming=wire(near?'M227 211V106H132':'M184 239L169 258H113V249');
  const write=wire(near?'M113 88V82H132V61':'M132 230H157V74H132V61');
  travel(incoming,near?3.4:3.6,5,delta);
  travel(write,6.3,8.5,sum);
  op(113,y,18,t=>t>=5&&t<6.3?sum:'+');
  if (!near) text(11,94,tr('读','Read'),'','start');
  text(165,76,tr('写','Write'),'','start');
  box(183,212,88,36,t=>t<(near?3.4:3.6)?'Δ = '+delta:'Δ','#fff1cb');
  text(near?125:227,190,t=>t>=5&&t<6.3?'12 + '+delta+' = '+sum:'','live');
  text(226,264,tr('引擎输出','PE output'));
  text(147,291,t=>tr('跨层数值','Transfers')+'   '+(near?(t<3.864?'·':'↑ '+delta):t<3.174?'·':t<7.325?'↓ 12':'↓ 12     ↑ '+sum),'note');
  return 306;
})
