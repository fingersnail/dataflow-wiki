flowPair(({tr,text,wire,travel,box,op},final,open)=>{
  const val=['2','5',open?'…':'■'];
  val.forEach((x,k)=>{
    const c=53+94*k;
    box(c-26,29,52,30,x,k===2?'#dcedf8':'#fff4de');
    const path=wire('M'+c+' 59L'+(147+(k-1)*22)+' 111',k===2?'control':'data');
    if(k<2||!open)travel(path,.3+3*k,1.45+3*k,x,k===2);
  });
  text(147,12,tr('可能继续 …   结束 ■','More possible …   End ■'),'dim');
  box(80,112,134,35,final?tr('最终和','Final sum'):'Map (×2)');
  if(final)text(147,170,t=>tr('已累加 ','Subtotal ')+(t<1.45?0:t<4.45?2:7),'note');
  const path=wire('M147 147V158H48V216H87');
  if(!final){travel(path,1.48,2.86,4);travel(path,4.48,5.86,10)}
  else if(!open)travel(path,7.49,8.87,7);
  box(88,200,165,32,t=>final?(open||t<8.87?'∅':7):(t<2.86?'·':t<5.86?'4':'4    10'),'#fff0c8');
  text(147,257,t=>final&&open?tr('不满足有界输入要求','Requires bounded input'):final&&t<8.87?tr('等结束，尚未发布','Awaiting end · no output'):tr('已发布的输出','Emitted output'),'letter');
  return 278;
});
