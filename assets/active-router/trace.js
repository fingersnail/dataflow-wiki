flowPair(({box,text,wire,travel,tr},full,a)=>{
  const n=a?3:2;
  box(6,12,128,35,tr('原待发 ','Initial jobs ')+n,'#fff1ce');
  box(159,12,127,35,tr('原空位 ','Initial slots ')+(full?0:2),'#e2eff9');
  wire('M68 47V65H141V82','control');
  travel(wire('M222 47V65H153V82','control'),.5,2,full?0:2,true);
  box(81,83,132,30,t=>t<2?'SNAP':'SNAP → '+(full?0:2));
  wire('M147 113V132');box(83,133,128,26,'BR   space > 0');
  for(let k=0;k<2;k++){
    const x=k?224:69;const path=wire('M'+(k?173:121)+' 159V176H'+x+'V201','control');
    if(k===full)travel(path,3.4,5.6,'✓',true);
    box(x-56,202,112,28,k?'EXIT':'SEND 2',t=>t>=5.6&&k===full?'#ffe2ad':'white');
  }
  const p=wire('M69 230V257');
  if(!full)travel(p,6.4,8,2);
  box(13,258,112,27,t=>tr('本次分派 ','Grant ')+(t>=8&&!full?2:0));
  text(219,271,t=>tr('待发 ','Left ')+(t>=8&&!full?n-2:n));
  return 297;
});
