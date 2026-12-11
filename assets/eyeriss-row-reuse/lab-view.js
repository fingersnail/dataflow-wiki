function drawLabFigure({rows,weights,pixels}) {
  const L=LabPlot.name, slider=document.getElementById("inspect-window");
  slider.max=Math.max(0,rows.length-1);
  slider.disabled=rows.length<=1;
  const ix=Math.min(+slider.value,Math.max(0,rows.length-1)), row=rows[ix];
  document.getElementById("inspect-index").textContent=row?"y"+ix:"—";
  const g=new LabPlot(L("Selected convolution window, resident weights and reused input elements","选定窗口的驻留权重、输入像素与重用"),271);
  if(!row){g.text(185,100,L("No full window matches these dimensions.","当前尺寸下没有完整窗口。"));return;}
  if(ix>0){
    const previous=rows[ix-1], prev=weights.map((_,k)=>previous.start+k);
    const retained=prev.filter(idx=>idx>=0&&idx<pixels.length&&idx>=row.start&&idx<row.start+weights.length);
    g.text(10,224,L("Previous window","上一窗口")+" ["+prev.map(idx=>pixels[idx]??0)+"]",{"text-anchor":"start"});
    g.text(10,251,L("PE input store → current window: ","PE 输入存储 → 本窗口：")+(retained.map(idx=>"x"+idx+"="+pixels[idx]).join(", ")||"∅"),{"text-anchor":"start"});
  }
  const dx=Math.min(114,326/weights.length), left=(370-dx*weights.length)/2;
  g.text(8,16,L("Input window","输入窗口"),{"text-anchor":"start"});
  for(let k=0;k<weights.length;k++){
    const idx=row.start+k,valid=idx>=0&&idx<pixels.length, fresh=row.fresh.includes(idx),x=left+dx*k,cx=x+dx/2;
    const color=!valid?"url(#hatch)":fresh?"#eed5af":"#c0d9ec";
    g.rect(x+2,29,dx-4,34,color);
    g.text(cx,51,valid?pixels[idx]:"0",{"font-size":16,"font-weight":650});
    g.text(cx,77,valid?"x"+idx:L("pad","补零"),{"font-size":11});
    g.arrow(cx,81,cx,94);
    g.rect(x+2,96,dx-4,26,"#ede8f4");g.text(cx,114,"×"+weights[k],{"font-size":12});
    g.line(cx,125,cx,138);g.line(cx,138,185,138);
  }
  g.arrow(185,138,185,149);g.text(185,169,"y"+ix+" = "+row.total,{"font-size":17,"font-weight":650});
  g.rect(12,184,11,11,"#eed5af");g.text(29,194,L("new input","新传入"),{"text-anchor":"start","font-size":12});
  g.rect(119,184,11,11,"#c0d9ec");g.text(136,194,L("retained","沿用上个窗口"),{"text-anchor":"start","font-size":12});
  g.rect(246,184,11,11,"url(#hatch)");g.text(263,194,L("local zero","本地补零"),{"text-anchor":"start","font-size":12});
}
