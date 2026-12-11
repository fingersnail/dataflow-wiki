{
  const en = document.documentElement.lang === "en";
  processDiagram({
    title:en?"Three inputs pass through one pipeline":"三组输入流过同一条流水线",
    caption:en?"A new input starts every 2τ. Each takes 3τ to pass through F, M and H. The results arrive at 3τ, 5τ and 7τ.":"每隔 2τ 启动一组新输入。每组依次经过 F、M、H 耗时 3τ，三个结果分别在 3τ、5τ 和 7τ 到达。",
    duration:10.4,still:3.4,draw({wire,label,element,token,readout,t}) {
      wire("M28 81 H427");
      const stations=[95,206,317], formulas=["F · x + 1","M · 2x","H · x − 1"];
      stations.forEach((x,i)=>{element("circle",{cx:x,cy:81,r:15,class:"node"});label(x,43,formulas[i]);});
      for(let input=1; input<=3; input++) {
        const start=(input-1)*2.5;
        const values=[input,input+1,2*(input+1),2*(input+1)-1];
        stations.forEach((x,i)=>{
          const at=start+i*1.25;
          token(String(values[i]),[[at,i===0?28:stations[i-1]+15,81],[at+0.75,x,81],[at+1.25,x,81]],input===2?"blue":"amber");
        });
        token(String(values[3]),[[start+3.75,333,81],[start+4.3,428,81],[start+4.6,428,81]],input===2?"blue":"amber");
      }
      readout(230,145,[[0,t("已交付","Delivered")+"   —"],[3.75,"3τ  →  3"],[6.25,"3τ  →  3      5τ  →  5"],[8.75,"3τ  →  3      5τ  →  5      7τ  →  7"]]);
    }
  });
}
