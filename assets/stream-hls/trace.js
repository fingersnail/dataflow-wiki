flowPair(({text,box,wire,travel,tr},swap,a)=>{
  const col=!!a!==!!swap, seq=col?'acbd':'abcd', want=a?'abcd':'acbd';
  text(147,17,col?'j → i':'i → j','letter');
  for(let k=0;k<4;k++){
    const x=110+k%2*74, y=34+(k>>1)*37;
    box(x-28,y,56,30,'abcd'[k],k===1||k===2?'#fff0cf':'white');
    const idx=seq.indexOf('abcd'[k]), tx=45+idx*68;
    const p=wire('M'+(x+(k<2?(k?-29:29):0))+' '+(k<2?49:101)+(k<2?'V114':'V126')+'L'+tx+' 154');
    travel(p,.2+idx*.67,.8+idx*.67,seq[idx]);
  }
  for(let k=0;k<4;k++){
    const x=45+k*68, fill=seq[k]===want[k]?'#eaf2f8':'#ffe8bf';
    box(x-24,155,48,28,t=>t>=.8+k*.67?seq[k]:'·');
    wire('M'+x+' 183v45',seq[k]===want[k]?'data':'control');
    box(x-24,230,48,28,want[k],t=>t<4?'white':fill);
    if(k===1)text(x+15,206,t=>t<4?'':swap?'✓':'×','letter');
  }
  text(147,281,t=>t<6.2?tr('需求次序','Required order'):swap?tr('可顺序消费','FIFO order matches'):tr('需重排或可寻址缓冲','Reorder or use a buffer'),'note');
  return 300;
});
