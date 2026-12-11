function drawLabFigure({endMean,endPeak,join,mean,peak,duration,single}) {
  const L=LabPlot.name,g=new LabPlot(L("Mean and peak execution intervals meet at the response join","均值和峰值的执行区间与应答汇合点"),176);
  const end=join+1,x=t=>69+277*t/end;
  for(let t=0;t<=end;t++){g.line(x(t),19,x(t),125,"#dce0e7",{"stroke-width":.8});g.text(x(t),144,t);}
  const rows=[[L("Mean","均值"),0,endMean,"μ="+mean],[L("Peak","峰值"),endPeak-duration,endPeak,"p="+peak],[L("Join","汇合"),join,end,""]],colors=["#c1d9ed","#ead2ae","#d4c4e1"];
  rows.forEach(([name,start,stop,value],i)=>{
    const y=24+i*35;g.text(8,y+17,name,{"text-anchor":"start"});
    g.rect(x(start)+1,y,x(stop)-x(start)-2,23,colors[i]);g.text((x(start)+x(stop))/2,y+16,value);
    if(i<2)g.path(`M${x(stop)} ${y+23}H${x(join)}V${94}`,"#7e8093",{"stroke-dasharray":"3 2"});
  });
  g.text(8,165,single?L("One worker: peak waits for mean to finish.","单执行单元：峰值分支等待均值分支完成。"):L("Independent workers start both branches together.","独立执行单元：两个分支同时开始。"),{"text-anchor":"start"});
}
