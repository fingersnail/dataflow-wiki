flowPair(({tr,text,wire,box,op,travel},busy,alt)=>{
  const b=alt?9:5;
  text(53,19,tr('生产端','Producer'),'letter');
  text(219,19,tr('子任务所在核','Child core'),'letter');
  box(8,34,92,31,'R · n = 2');
  box(172,34,111,31,tr('参数槽 R','Arg slot R'));
  wire('M100 41H171');
  wire('M172 59H101','control');
  text(136,29,tr('参数','Args'));
  text(136,70,'TaskID','note');
  box(173,95,110,33,t=>busy||t<2?tr('等待 R','R pending'):t<4?tr('就绪 R','R ready'):t<8.8?tr('执行 R','Run R'):tr('已完成 R','R done'),'#edf4fa');
  wire('M227 65V93','control');
  box(9,95,88,33,tr('发送端口','TX port'));
  travel(wire('M97 101H171','control'),.4,1.7,'!',true);
  const reply=wire('M173 122H99','control');
  if(!busy) travel(reply,2,3.6,'✓',true);
  text(135,87,tr('通知','Notify'),'note');
  text(135,141,busy?tr('无回复','No reply'):tr('确认','Ack'),'note');
  wire('M227 128V166','control');
  box(12,168,37,32,t=>!busy&&t>=6.3?'·':b,'#fff1cb');
  box(49,168,37,32,t=>!busy&&t>=4?'·':3,'#fff1cb');
  box(172,168,111,32,t=>busy?tr('旧任务','Older task'):t<2||t>=8.8?tr('空闲','Free'):'R',busy?'#eee':'#e2f0fb');
  const data=wire('M86 184H170'), consume=wire('M227 200V224');
  const close=wire('M97 111H171','control');
  if(!busy) {
    travel(data,4,5.2,3); travel(consume,5.2,5.55,3);
    travel(data,6.3,7.5,b); travel(consume,7.5,8.2,b);
    travel(close,7.55,8.8,'×',true);
  }
  op(227,241,16,'+');
  const sumPath=wire('M211 241H140');
  if(!busy) { travel(sumPath,5.55,5.99,3); travel(sumPath,8.2,8.7,3+b); }
  box(79,225,59,32,t=>busy||t<5.99?'·':t<8.7?3:3+b,t=>busy||t<5.99?'white':'#ffe3a4');
  text(41,241,tr('部分和','Sum'));
  return 268;
})
