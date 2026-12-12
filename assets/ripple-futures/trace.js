flowPair(({text,box,op,wire,travel,tr},atomic,a)=>{
  const dest=a?'D':'C', both=a||!atomic;
  text(147,16,'async F (v)   ·   ind','letter');
  for(let i=0;i<2;i++){
    const x=62+170*i, target=i?dest:'C', ok=!i||both;
    op(x,51,16,'AB'[i]);
    travel(wire('M'+x+' 67V102'),.4+i*.45,2.4+i*.48,target);
    box(x-51,103,102,27,t=>t<2.4+i*.48?'·':target+'   '+(atomic?'CAS':'load'),'#eef3f8');
    const p=wire('M'+x+' 130L'+(a?x:(i?185:109))+' 170','control');
    travel(p,3.08+i*.8,4.4+i*.8,'AB'[i],true);
    text(x,222,t=>t<5.3?'':!atomic&&t<6.25?tr('读到空','Read ∅'):ok?'push('+target+')':tr('认领失败','CAS failed'),ok?'live':'dim');
    if(ok)travel(wire('M'+x+' 237V248H'+(i?189:105)+'V267'),6.58+i*.32,7.6+i*.32,target);
  }
  const who=t=>t<(atomic?4.4:6.26)?'∅':!atomic&&!a&&t>=6.5?'B':'A';
  if(!a)box(59,171,176,30,t=>'parent[C] = '+who(t),'#fff0ce');
  else{
    box(3,171,121,30,t=>'parent[C] = '+who(t),'#fff0ce');
    box(170,171,121,30,t=>'parent[D] = '+(t<(atomic?5.2:6.5)?'∅':'B'),'#fff0ce');
  }
  box(52,268,190,29,t=>tr('队列 ','Queue ')+(t<7.6?'∅':t<7.92?'C':t<8.21?(both?'C   '+dest:'C'):(both?dest:'∅')));
  travel(wire('M147 297V333'),8.21,8.94,'C');
  text(147,351,t=>t>=8.94?tr('启动 F(C)','Start F(C)'):'','letter');
  return 370;
});