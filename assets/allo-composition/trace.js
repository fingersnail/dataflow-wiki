flowPair(({text,box,wire,travel,tr},cyclic,a)=>{
  const second=1+a, bank=i=>cyclic?i%2:i>>1, same=bank(second)===0;
  text(147,18,tr('生产者写入 Z','Producer writes Z'),'letter');
  for(let b=0;b<2;b++){
    const x=73+b*148;
    text(x,121,tr('体','B')+b,'note');
    box(x-60,136,120,56,'','#f5f8fa');
    const path=wire('M'+x+' 192V219L'+(b?182:112)+' 252');
    if(!b)travel(path,3.5,5.5,0);
    if(b===bank(second))travel(path,same?6.3:3.5,same?7.8:5.5,second);
  }
  for(let i=0;i<4;i++){
    const from=39+72*i, x=48+148*bank(i)+50*(cyclic?(i>>1):i%2);
    box(from-23,39,46,28,'Z'+i);
    travel(wire('M'+from+' 67L'+x+' 104V146'),.35+i*.42,1.53+i*.42,i,true);
    box(x-20,149,40,29,t=>t>=1.53+i*.42?'Z'+i:'·',t=>t>=3.4&&(i===0||i===second)?'#ffe2ac':'white');
  }
  text(147,220,t=>t<3.4?'':same?tr('同一端口','Same port'):tr('两个端口','Two ports'),'dim');
  box(72,253,150,30,t=>t<5.5?'·':same&&t<7.8?'Z0    ·    …':'Z0    ·    Z'+second);
  text(147,303,t=>t<5.5?'':same&&t<7.8?'Z'+second+tr(' 等体 0',' waits for B0'):tr('取数 ','Fetch ')+(same?2:1)+tr(' 拍',same?' cycles':' cycle'),'live');
  return 322;
});
