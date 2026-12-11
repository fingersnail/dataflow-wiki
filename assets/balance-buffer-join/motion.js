{
  const en=document.documentElement.lang==="en";
  processDiagram({
    title:en?"Where do the early values wait?":"先到的值在哪里等？",
    caption:en?"Above, the early copies of a and b wait in a queue at the join. Below, two delay stages hold them on the way. Both schedules deliver (a,a), (b,b), (c,c).":"上图中，先到的 a、b 在汇合点前排队。下图将这段等待分摊到途中两级延迟。两种安排都依次交付 (a,a)、(b,b)、(c,c)。",
    duration:10.5,still:4.3,draw({wire,label,element,token,t}) {
      [[51,true],[132,false]].forEach(([y,queued])=>{
        label(22,y-32,queued?t("汇合前排队","Queue at join"):t("途中延迟两级","Two delay stages"),"start");
        wire("M30 "+(y-8)+" H289 L323 "+y+" H425");
        wire("M30 "+(y+16)+" H290 L323 "+y);
        if (!queued) for (const x of [115,205]) element("path",{d:"M"+(x-15)+" "+(y+5)+" h30",class:"wire"});
        const time=1.44;
        ["a","b","c"].forEach((letter,i)=>{
          const s=0.35+i*time,join=s+3*time;
          let stops;
          if(queued) {
            const waitingX=285-i*22;
            stops=[[s,30,y-8],[s+time,waitingX,y-8],[s+2*time,waitingX,y-8],[join-.3,290,y-8],[join,323,y]];
          }else stops=[[s,30,y-8],[s+time,115,y-8],[s+2*time,205,y-8],[join,323,y]];
          token(letter,stops);
          token(letter,[[s,30,y+16],[join-.35,290,y+16],[join,323,y]],"blue");
          token(letter+letter,[[join,323,y],[join+0.8,424,y],[join+1.08,424,y]]);
        });
      });
    }
  });
}
