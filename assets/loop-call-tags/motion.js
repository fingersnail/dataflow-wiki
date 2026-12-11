{
  const t = (zh, en) => document.documentElement.lang === "en" ? en : zh;
  processDiagram({
    title: t("循环回边与递归返回口", "Loop feedback and recursive returns"),
    caption: t("循环在同一测试点比较每一轮的 i，假路把 2 交给外层。两个子调用运行同一函数。C0 的 0 先到 P.R 并停住；C1 的 1 经自己的返回地址进入 P.L。P 的两个槽齐备后才求和。", "The loop tests i at the same node each time and exits with 2. Both children execute the same function. C0 returns 0 to P.R first. C1 returns 1 to P.L using its own return address. P adds only after both slots fill."),
    duration: 10, still: 2.4,
    draw({wire, label, token, readout, element}) {
      const tagged=(number,tag,stops,color)=>{
        token(number,stops,color);
        const root=element("g");
        const group=root.previousElementSibling;
        root.remove();
        const address=element("text",{x:12,y:-11,"text-anchor":"start"},group);
        address.style.fontSize="11px";
        address.textContent=tag;
      };
      wire("M42 37 H237 L301 70");
      wire("M42 128 H237 L301 98");
      wire("M309 84 H413");
      label(48, 24, "C1 · F(1)");
      label(48, 157, "C0 · F(0)");
      label(198, 26, "P.L");
      label(198, 155, "P.R");
      label(310, 53, "ADD");
      label(414, 63, t("返回", "return"));
      token("0", [[0.2, 46, 128], [1.8, 211, 128], [5.8, 211, 128], [6.6, 301, 98]], "blue");
      token("1", [[3, 46, 37], [4.8, 211, 37], [5.8, 211, 37], [6.6, 301, 70]], "amber");
      token("1", [[6.7, 310, 84], [8, 414, 84], [10, 414, 84]], "amber");
      readout(167, 89, [[0, "P = (·, ·)"], [1.8, "P = (·, 0)"], [4.8, "P = (1, 0)"], [6.7, "1 + 0 = 1"]]);
      label(50,202,t("种子","seed")); label(172,202,"i < 2");label(350,202,t("假 · 出口","false · exit"));
      wire("M50 222H174H380");wire("M174 226V263H74V222");
      label(225,265,t("真：i+1，轮号+1","true: i+1, iteration+1"),"start");
      for(let i=0;i<3;i++){
        const start=i*3;
        tagged(String(i),"L/"+i,[[start,i?74:50,222],[start+0.8,174,222],[start+1.35,174,222],
          ...(i<2?[[start+1.9,174,263]]:[[8.2,380,222]])],"blue");
        if(i<2)tagged(String(i+1),"L/"+(i+1),[[start+1.9,174,263],[start+2.55,74,263],[start+3,74,222]]);
      }
      tagged("2","L/0",[[8.2,380,222],[10,380,222]],"blue");
      readout(153,294,[[0,"L/0 · i=0"],[1.9,"L/1 · i=1"],[4.9,"L/2 · i=2"],[8.2,t("外层：轮号 0，值 2","outside: iteration 0, value 2")]]);
    }
  });
  const diagram = document.querySelector(".process-scene svg");
  diagram.setAttribute("viewBox","0 0 460 303");
  diagram.style.maxHeight = "378.75px";
}
