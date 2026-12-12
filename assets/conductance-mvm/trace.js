flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const g=[[1,3],[4,2]],v=[2,1-a];
  if(!b){
    text(147,18,tr('数字输入 → DAC → 行线','Digital input → DAC → rows'),'letter');
    v.forEach((u,i)=>{
      const y=79+87*i;
      box(8,y-16,51,32,'V='+u,'#eaf3fb');
      const w=wire('M59 '+y+'H99');
      wire('M151 '+y+'H204');
      travel(w,.3,2.4,u,true);
      g[i].forEach((n,j)=>{
        const x=125+j*105;
        box(x-26,y-15,52,30,'G='+n);
        text(x+28,y+33,after(5.5,u*n),'live');
      });
    });
    [125,230].forEach((x,j)=>{
      wire('M'+x+' 94V151');
      travel(wire('M'+x+' 181V244'),6.3,8.5,2*g[0][j]+v[1]*g[1][j]);
      text(x,263,after(8.5,'I'+j+' = '+(2*g[0][j]+v[1]*g[1][j])),'note');
    });
  }else{
    [74,220].forEach((x,j)=>{
      text(x,18,tr('列 ','Column ')+j,'letter');
      v.forEach((u,i)=>{
        const p=x+(i?33:-33);
        text(p,53,after(2.4,u+'×'+g[i][j]));
        travel(wire('M'+p+' 68V110'),3.2,5.5,u*g[i][j],!!i);
        box(p-24,110,48,26,after(5.5,u*g[i][j]));
        wire('M'+p+' 136L'+(x+(i?10:-10))+' 175');
      });
      const z=2*g[0][j]+v[1]*g[1][j];
      op(x,188,16,'+');
      travel(wire('M'+x+' 204V241'),6.4,8.5,z);
      box(x-51,241,102,30,after(8.5,'ADC → '+z),'#fff2d5');
    });
  }
  return 291;
});
