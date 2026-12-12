flowPair(({tr,box,text,op,wire,travel},swap,alt)=>{
  const v=alt?4:2, weights=swap?['3/5','0','2/5']:['3/4','1/4','0'];
  text(147,17,tr('取前两项','Top 2')+'    ·    x = '+v,'letter');
  for(let i=0;i<3;i++){
    const x=43+i*104, active=weights[i]!=='0', mul=[2,4,7][i], val=v*mul;
    text(x,44,'ABC'[i]+'   '+[3,1,swap?2:0.5][i],'dim');
    box(x-35,59,70,26,t=>t<1?'·':weights[i],t=>active&&t>=1?'#e1eff9':'#f6f7f8');
    const branch=wire('M'+x+' 85V129',active?'data':'guide');
    op(x,150,20,'×'+mul);
    text(x,187,t=>!active?'–':t<5?'·':val,'live');
    text(x===147?194:i===0?36:258,i===1?253:229,t=>active&&t>=5?'×'+weights[i]:'','note');
    const out=wire('M'+x+' 200L'+(133+i*14)+' '+(i===1?231:237),active?'data':'guide');
    if(active) {
      travel(branch,3.1,4.6,v);
      travel(out,6.2,8,val);
    }
  }
  op(147,251,20,'Σ');
  text(147,290,t=>t<8?'·':2*v+' × '+weights[0]+' + '+(swap?7:4)*v+' × '+(swap?'2/5':'1/4')+' = '+(swap?4:2.5)*v,'letter');
  return 308;
})
