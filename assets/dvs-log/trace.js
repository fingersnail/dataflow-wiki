flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  const x=[0,1,2,a?2:0];
  if(!b){
    const y=v=>183-v*62;
    for(let j=0;j<=2;j++){
      text(16,y(j),j);
      wire('M33 '+y(j)+'H273','guide');
    }
    x.forEach((v,i)=>{
      const u=43+72*i;
      text(u,218,'t'+i,'dim');
      if(i){
        const s=3*(i-1);
        travel(wire('M'+(u-72)+' '+y(x[i-1])+'L'+u+' '+y(v),'data',t=>t>=s+.05),s+.05,s+.9,v);
      }
      text(u,y(v)-18,after(i?3*i-2.1:0,v,''),'live');
    });
    text(147,256,tr('相邻网格相差 1','Grid spacing = 1'),'note');
  }else{
    [tr('亮度','Level'),tr('变化','Change'),tr('发出','Emit'),tr('新参考','New ref.')].forEach((v,i)=>text(34+i*75,24,v,'letter'));
    [1,2,3].forEach((j,i)=>{
      const y=68+73*i,s=i*3,d=[1,2,a?0:'−2'][i],fire=i===1||i===2&&!a;
      const v=fire?(i===1?'+':'−'):'∅';
      [x[j],d,v,[0,2,x[3]][i]].forEach((n,k)=>box(13+k*75,y-14,42,28,after(s+.9+k*.62,n),k===2?'#fff5df':'#fff'));
      for(let k=0;k<3;k++)travel(wire('M'+(55+75*k)+' '+y+'h33'),s+1+k*.62,s+1.52+k*.62,[x[j],d,v][k],k===2);
      if(i<2)wire('M259 '+(y+14)+'v22H109v23','control');
    });
    text(147,256,tr('初始参考 0 · 阈值 2','Initial reference 0 · threshold 2'),'note');
  }
  return 278;
});
