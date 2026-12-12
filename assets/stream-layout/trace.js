flowPair(({text,box,wire,travel,tr},b,a)=>{
 const vals=a?[2,4,6,8]:[1,2,3,4];
 text(147,15,tr('按行输入','Row input'),'letter');
 for(let i=0;i<4;i++){
  const x=47+i*66, j=b?[0,2,1,3][i]:i;
  box(x-23,34,46,28,vals[i]);
  travel(wire('M'+x+' 62V102'),.2+i*.7,1.4+i*.7,vals[i]);
  box(x-23,103,46,28,t=>t>=1.4+i*.7&&t<4+j*1.1?vals[i]:'·','#e1eff9');
  const tx=47+j*66;
  travel(wire('M'+x+' 131L'+tx+' 193'),4+j*1.1,5+j*1.1,vals[i]);
  box(tx-23,194,46,28,t=>t>=5+j*1.1?vals[i]:'·',j===1?'#ffe3a7':'white');
 }
 text(147,245,tr('目标 ','Target ')+[vals[0],vals[2],vals[1],vals[3]].join(', '));
 return 265;
});
