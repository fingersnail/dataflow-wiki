{
  const en=document.documentElement.lang==="en";
  processDiagram({
    title:en?"Which call owns this operand?":"到达的操作数属于哪次调用？",
    caption:en?"Matching by port alone mixes A and B. Keeping calls separate gives A: 10 − 1 = 9 and B: 20 − 7 = 13.":"只按端口配对会把 A、B 两次调用混在一起。按调用分别等待，A 得到 10 − 1 = 9，B 得到 20 − 7 = 13。",
    duration:10.8,still:7.8,draw({wire,label,token,readout,t}) {
      label(22,24,t("只看端口","Ports only"),"start");label(22,97,t("区分调用","Match by call"),"start");
      wire("M32 54 H225");wire("M32 123 H114 L163 109 H225");wire("M114 123 L163 149 H225");
      label(244,113,"A");label(244,153,"B");
      const arrivals = [
        {at: 0.30, value: "10", call: "A", side: "left",  portFires: 3.4, callFires: 5.53},
        {at: 2.25, value: "7",  call: "B", side: "right", portFires: 3.4, callFires: 7.73},
        {at: 4.40, value: "1",  call: "A", side: "right", portFires: 7.8, callFires: 5.53},
        {at: 6.60, value: "20", call: "B", side: "left",  portFires: 7.8, callFires: 7.73}
      ];
      for (const {at, value, call, side, portFires, callFires} of arrivals) {
        const lane = call === "A" ? 109 : 149;
        const color = call === "A" ? "amber" : "blue";
        const port = side === "left" ? 184 : 217;
        token(call + value, [[at,32,54], [at + .95,port,54], [portFires,port,54]], color);
        token(call + value, [[at,32,123], [at + .45,114,123], [at + .75,163,lane],
          [at + 1,port,lane], [callFires,port,lane]], color);
      }
      readout(270,59,[[0,"—"],[1.25,"10 − …"],[3.4,"10 − 7 = 3"],[5.35,"… − 1"],[7.8,"20 − 1 = 19"]],"start");
      readout(271,113,[[0,"—"],[1.31,"10 − …"],[5.53,"10 − 1 = 9"]],"start");
      readout(271,153,[[0,"—"],[3.26,"… − 7"],[7.73,"20 − 7 = 13"]],"start");
    }
  });
}
