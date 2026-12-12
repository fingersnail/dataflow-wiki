flowPair(({text,box,wire,travel,tr},flat,a)=>{
  const n=4+a, cut=flat?3:n;
  text(147,16,tr('存储坐标 (行,列)','Stored pairs (row, col)'),'letter');
  for(let k=0;k<6;k++){
    const row=Number(k>=n), x=29+k*47, lane=Number(k>=cut);
    const to=lane?255-42*(5-k):29+42*k;
    box(x-21,37,42,28,'('+row+','+(row?k-n:k)+')',row?'#e3effb':'#ffefc6');
    const dest=lane?177:115;
    const p=wire('M'+x+' 65L'+to+' '+(dest-1));
    travel(p,.22+k*.52,1.32+k*.52,k+1);
    box(to-17,dest,34,29,t=>t>1.32+k*.52?k+1:'·',row?'#e3effb':'#ffefc6');
  }
  text(40,159,'P · '+cut,'letter');
  text(52,191,'Q · '+(6-cut),'letter');
  const p=cut*(cut+1)/2, r=n*(n+1)/2;
  text(147,230,t=>t<5?'':tr('第 0 行','Row 0')+'   '+(flat?p+' + '+(r-p)+' = ':'')+r,'live');
  text(147,263,t=>t<7?'':tr('第 1 行','Row 1')+'   '+(21-r),'note');
  return 283;
});
