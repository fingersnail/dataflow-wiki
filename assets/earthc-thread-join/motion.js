{
  const en=document.documentElement.lang==="en";
  processDiagram({
    title:en?"Two returns wake the join":"两个返回通知唤醒汇合线程",
    caption:en?"G stores 5 in v first. F stores 9 in u. Each signals after writing. With both notifications in, J can run u − v = 4.":"G 先将 5 写入 v，F 再将 9 写入 u。各自写完才通知 J；收到两个通知后，J 才能执行 9 − 5。",
    duration:9,still:6.75,draw({wire,label,element,token,readout,t}) {
      [[45,"F","u","9",3],[126,"G","v","5",0.5]].forEach(([y,name,slot,n,s])=>{
        label(26,y+5,name);wire("M45 "+y+" H210 L301 86");
        label(188,y-15,slot);token(n,[[s,45,y],[s+1.4,187,y],[7.7,187,y]]);
        token("✓",[[s+1.6,210,y],[s+2.5,301,86]],"blue");
      });
      element("circle",{cx:325,cy:86,r:20,class:"node"}); label(325,91,"J");
      readout(326,149,[[0,t("等两个通知","Awaiting two signals")],[3,t("还等一个通知","Awaiting one signal")],[5.5,t("已就绪","Ready")],[6.45,"9 − 5 = 4"]]);
      wire("M345 86 H432");token("4",[[6.45,347,86],[7.75,420,86],[8.6,420,86]]);
    }
  });
}
