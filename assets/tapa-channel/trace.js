flowPair(({box,wire,travel,text,tr},consume,a)=>{
  const items=a?['E','5','E']:['2','5','E'], action=consume?(a?'open':'read'):(a?'eot':'peek');
  text(147,19,tr('队首在左 · E 表示事务结束','Head at left · E marks end'),'letter');
  for(let i=0;i<3;i++){
    const x=67+i*80;
    box(x-33,49,66,38,t=>items[i+Number(consume&&t>=4)]||'·',t=>items[i+Number(consume&&t>=4)]==='E'?'#deeffb':'#fff3d8');
    if(i&&consume)travel(wire('M'+x+' 87v26h-80V89','guide'),3.2,3.97,items[i],items[i]==='E');
  }
  travel(wire('M50 87V152H91',consume?'data':'control'),1.1,3.03,items[0],!!a);
  box(92,136,110,32,action);
  const msg=a?(consume?tr('边界已取走','End consumed'):'true'):2;
  travel(wire('M147 168V205'),4.18,5.73,a?'✓':2,true);
  box(74,206,146,31,t=>t<5.73?'·':msg);
  text(147,265,t=>t<6.2?'':tr('余下 ','Remaining ')+items.slice(consume).join('   '),'note');
  return 286;
});
