flowPair(({text,box,wire,travel,op,tr},idle,a)=>{
  const b=a?8:11;
  for(let i=0;i<2;i++){
    const x=54+186*i;
    text(x,16,'AB'[i],'letter');
    box(x-43,36,86,30,t=>!i?12:t<6.2?(idle?tr('空闲','Idle'):7):b);
    const p=wire('M'+x+' 66V107H'+(i?173:121),i&&idle?'control':'data');
    if(!i||!idle)travel(p,3.05,4.18,i?7:12);
    if(i)travel(p,6.2,8.35,b,true);
  }
  op(147,107,25,'min');
  wire('M147 132V170');
  const initial=idle?12:7, w=t=>t<8.35?initial:Math.max(initial,b);
  box(12,128,78,28,t=>t<5.4?tr('上次','Prior'):'W₀ = '+initial,'#deeffb');
  wire('M51 156V185H86','control');
  text(190,152,t=>t<4.18?'':tr('候选 ','Min ')+(t<8.35?initial:b),'dim','start');
  box(87,171,188,28,t=>t<4.18?'·':t<8.35?'W = '+initial:'max('+initial+', '+b+') = '+w(t),'#fff0cf');
  wire('M275 185H285V73H19V127','guide');
  wire('M21 230H278');
  for(const n of [0,7,10,12]){
    const x=21+19*n;
    wire('M'+x+' 223v14','guide');
    text(x,249,n,'dim');
  }
  for(const n of [7,8,11,12])text(21+19*n,214,t=>t>=4.18&&w(t)===n?'▼':'','live');
  text(147,275,t=>t<4.18?'':(w(t)>=10?tr('触发窗口','Fire window'):tr('等待','Wait'))+'   [0,10)','note');
  return 296;
});
