flowPair(({tr,text,box,wire,op,travel},put,alt)=>{
  const d=alt?4:2, result=7+d, start=put?6:3.2;
  text(52,17,tr('源分区','Source vault'),'letter');
  text(213,17,tr('目标分区','Target vault'),'letter');
  wire('M117 7V169M117 211V225','guide');
  box(6,36,91,30,'u → v','#edf3fa');
  box(151,36,131,30,t=>'v = '+(t<start+2.2?7:result),t=>t<start+2.2?'#edf3fa':'#ffe1a2');
  text(51,83,tr('邻接表','Edges'));
  text(218,83,'DRAM');
  wire('M12 66V105H19');
  box(20,96,74,26,tr('源核','Core P'));
  text(67,143,t=>t<1?'u':put?tr('继续','Next edge'):t<8.6?tr('等待','Waiting'):'r = '+result,'note');
  op(216,136,22,t=>t<start+1||t>=start+1.6?tr('核 Q','Q'):'7+'+d);
  travel(wire('M168 66V136H192'),start,start+1,7);
  travel(wire('M239 136H268V66'),start+1.6,start+2.2,result);
  const request=wire('M23 122V206H148');
  text(82,188,'add(v, '+d+')');
  travel(request,.4,2.5,'+'+d);
  if(put){
    for(let i=0;i<3;i++) box(149+i*45,191,44,30,t=>i===0&&t>=2.5&&t<6?'+'+d:'·',
      t=>!i&&t>=2.5&&t<6?'#ffe1a2':'white');
    travel(wire('M171 191V174H216V159'),6,7,'+'+d);
    text(215,238,tr('消息队列','Message queue'));
    wire('M8 258H285','control');
    text(148,275,t=>t<6?tr('屏障前','Before barrier'):t<8.5?tr('排空队列','Drain at barrier'):tr('屏障完成','Barrier complete'),'note');
  } else {
    box(149,191,131,30,t=>t>=2.5&&t<3.2?'+'+d:tr('中断','Interrupt'));
    travel(wire('M216 191V159'),3.2,4.2,'+'+d);
    travel(wire('M236 145H285V257H10V115H18'),5.5,8.6,result,true);
    text(150,240,tr('返回值','Return value'),'note');
  }
  return 290;
})
