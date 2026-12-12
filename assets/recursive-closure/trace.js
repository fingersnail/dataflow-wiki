flowPair(({op,wire,travel,text,box,tr},front,a)=>{
  const ends=[1.03,2.9,5.82,8.25];
  for(let k=0;k<4;k++)op(39+k*71,39,16,'ABCD'[k]);
  for(let k=0;k<3-a;k++){
    const edge=wire('M'+(55+k*71)+' 39h38');
    travel(edge,(ends[k-1]||0)+.4,ends[k],'ABCD'[k+1]);
    if(!front&&k===1)travel(edge,3.3,5.82,'C',true);
  }
  const cols=[35,140,247];
  [tr('轮','Round'),tr('扩展起点','Extend'),tr('新增','New')].forEach((s,k)=>text(cols[k],88,s,'letter'));
  const rows=[['A','B'],['B','C'],[front?'C':'B C',a?'∅':'D'],[front?'D':'B C D','∅']];
  rows.slice(0,4-a).forEach(([from,newV],i)=>{
    const y=119+i*40, at=ends[i];
    text(cols[0],y,i);
    box(95,y-13,90,26,t=>t>=(ends[i-1]||0)+.4?from:'·');
    wire('M185 '+y+'h32');
    box(218,y-13,58,26,t=>t>=at?newV:'·',newV==='∅'?'#edf1f6':'#fff0cd');
  });
  text(147,279,t=>t>=ends[3-a]?'R(A) = {B, C'+(a?'':', D')+'}':'','live');
  return 298;
});
