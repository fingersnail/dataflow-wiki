{
  const en = document.documentElement.lang === "en";
  processDiagram({
    title: en ? "Three readers, one write" : "三个读者，一次写入",
    caption: en ? "A and B wait at the empty element. Writing 7 answers both. C reads the stored 7 later." : "A、B 的请求在空元素处等待。写入 7 后，两人各收到一份；稍后 C 来读时，元素里仍是 7。",
    duration:10, still:6.5, draw({t,wire,label,element,token,readout}) {
      const ys=[40,83,126], names=["A","B","C"];
      ys.forEach((y,i) => {
        label(40,y+5,names[i]); wire("M61 "+y+" H150 L213 83",false);
      });
      wire("M400 83 H247"); label(414,61,t("写入","Write"),"end");
      element("circle",{cx:230,cy:83,r:18,class:"node"});
      label(230,145,t("数组元素 i","Array element i"));
      readout(230,88,[[0,"∅"],[5,"7"]]);
      [[0.2,0],[1.5,1],[7.4,2]].forEach(([s,i])=>{
        const y=ys[i];
        token(names[i],[[s,62,y],[s+0.55,150,y],[s+1.1,200,83+(y-83)*0.24],
          [i===2?8.55:5,200,83+(y-83)*0.24]],"blue");
        const reply=i===2?8.55:5.07;
        token("7",[[reply,210,83],[reply+0.5,150,y],[reply+1.15,62,y],[i===2?9.7:7.25,62,y]]);
      });
      token("7",[[3.7,403,83],[5,246,83]]);
    }
  });
}
