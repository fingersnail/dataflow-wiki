flowPair(({box,text,wire,travel,tr,op}, b, a) => {
  const after = (s, v, before = '·') => t => t >= s ? v : before;
  if (!b){
    [49,147,245].forEach((x,i)=>{
      box(x-41,12,82,30,['RGB-D','DVS','IMU'][i]);
      const edge=wire('M'+x+' 42V90');
      if(i===a)travel(edge,.4,2.6,a?'E':'F');
    });
    box(8,90,278,66,'','#eaf3fb');
    text(147,107,'Jetson Xavier NX','letter');
    text(147,134,after(2.6,a?tr('事件流 E','Event stream E'):tr('图像帧 F','Frame F')));
    travel(wire('M147 156V211'),3.25,4.65,a?'E':'F');
    box(8,211,278,103,'','#f6f8fa');
    text(147,229,tr('天机芯','Tianjic'),'letter');
    [54,147,240].forEach((x,i)=>box(x-40,250,80,33,['CNN','SNN','CANN'][i],t=>i===a&&t>=4.65?'#ffe4ae':'white'));
    text(147,299,after(5.8,a?'E → SNN':'F → CNN',''),'live');
  } else {
    text(205,16,tr('三个连续吸引子网络','Three CANNs'),'note');
    [31,89,147,205,263].forEach((x,i)=>{
      text(x,43,['F','E',tr('位置','Place'),tr('航向','Head'),tr('时间','Time')][i]);
      const p=wire('M'+x+' 58V98');
      if(i===a)travel(p,4.65,5.8,a?'E':'F');
      box(x-26,98,52,30,['CNN','SNN','P','H','T'][i],t=>i===a&&t>=5.8?'#ffe4ae':'white');
      const q=wire('M'+x+' 128V183');
      if(i===a)travel(q,6.25,7.35,'z');
    });
    box(5,183,284,58,'','#f1f6fa');
    text(147,201,tr('多尺度液态池','Multiscale liquid pool'));
    text(147,225,after(7.35,a?tr('事件特征','Event features'):tr('帧特征','Frame features'),''),'live');
    travel(wire('M147 241V280'),7.6,8.65,'μ',true);
    box(47,280,200,30,after(8.65,tr('线性读出 → 地点','Linear readout → place')));
  }
  return 326;
});
