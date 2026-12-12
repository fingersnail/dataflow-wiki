flowPair(({box,text,wire,travel,op,tr},right,alt)=>{
  const last=alt?6:4;
  const tokens=right?[2,3,'S₁',last,'S₂','D']:[2,'S₁',3,last,'S₂','D'];
  text(147,16,tr('按到达顺序','In arrival order'),'letter');
  const sums=[];
  let total=0;
  tokens.forEach((n,i)=>{
    const x=32+i*46, data=typeof n==='number', start=.2+i*1.38, end=start+1.15;
    box(x-19,34,38,28,n,t=>t>=start&&t<end?(data?'#ffe1a6':'#d5ecff'):'white');
    const key=wire('M'+x+' 62V83L'+(122+i*10)+' '+(i===0||i===5?127:117),data?'data':'control');
    travel(key,start,end,n,!data);
    if(data) total+=n;
    else if(n!=='D') { sums.push([end,total]); total=0; }
  });
  op(147,145,30,'Σ');
  text(74,149,tr('行归约','Row sum'));
  sums.forEach(([at,result],i)=>{
    const x=i?209:85;
    const path=wire('M'+(i?165:129)+' 170L'+x+' 208');
    travel(path,at,at+.65,result);
    box(x-28,209,56,30,t=>t>=at+.65?result:'·',t=>t>=at+.65?'#ffe6b6':'white');
    text(x,258,tr('行 ','Row ')+(i+1));
  });
  return 276;
});
