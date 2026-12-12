flowPair(({tr,text,wire,box,op,travel},release,alt)=>{
  const v=alt?6:8;
  const shrunk=t=>release&&t>=4.5;
  box(15,12,72,28,t=>release&&t>=6.5?'·':'Fill('+v+')');
  text(193,26,t=>tr('可用额度 ','Credits ')+(release&&t>=5.9&&t<6.5?1:0),'note');
  const fill=wire('M62 40V92');
  if(release) {
    travel(fill,6.5,8,v);
    travel(wire('M23 111H9V26H14','control'),4.5,5.9,1,true);
  }
  for(const [i,val] of [2,5,1,4].entries()){
    const x=51+60*i;
    text(x+18,77,i,'dim');
    box(x-27,93,54,36,t=>i||!shrunk(t)?val:t<8?'·':v,
      t=>!i&&shrunk(t)?t<8?'#e1eff9':'#ffdc8b':(i<3&&t<3.5)||(release&&t>=6&&t<8&&i>0)||(release&&t>=8&&i>1)?'#fff1cb':'white');
    if(i<3) {
      const path=wire('M'+x+' 130V149L'+(99+i*12)+' '+(i===1?175:180));
      travel(path,.45+i*.45,1.5+i*.45,val);
    }
    text(x-15,76,t=>i===(shrunk(t)?1:0)?'h ↓':'','note');
  }
  op(111,193,17,t=>t<1.5||t>=2.5?'+':t<1.95?'2':t<2.4?'7':'8');
  travel(wire('M129 193H196'),2.5,3,8);
  text(224,164,tr('第一窗和','First sum'));
  box(198,179,52,28,t=>t>=3?8:'·');
  text(147,233,t=>tr('逻辑次序','Logical order')+'   '+(!shrunk(t)?'2  5  1  4':t<8?'5  1  4':'5  1  4  '+v),'letter');
  text(147,260,t=>release&&t>=4.5?(t<8?'h = 1   ·   n = 3':'h = 1   ·   n = 4'):'h = 0   ·   n = 4','note');
  if(release) {
    text(147,285,t=>t>=6?tr('第二窗','Window 2')+'   5 + 1 + 4 = 10':'','letter');
    text(147,307,t=>t>=8?tr('第三窗','Window 3')+'   1 + 4 + '+v+' = '+(5+v):'','live');
  }
  return release?324:278;
})
