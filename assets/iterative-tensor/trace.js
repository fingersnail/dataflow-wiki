flowPair(({tr, text, box, wire, travel}, transpose, a) => {
  const values = a ? [2,4,6,8] : [1,2,3,4];
  const order = transpose ? [0,2,1,3] : [0,1,2,3];
  const start = [.8, 3.18, 4.64, 6.4], end = [2.42, 4.43, 5.86, 8.24];
  const coord = i => '(' + Math.floor(i/2) + ', ' + (i%2) + ')';
  const current = t => Math.max(0, start.filter(s => s<=t).length-1);
  text(64, 20, a ? '2A' : 'A', 'letter');
  text(215, 20, tr('输出下标','Output index'), 'letter');
  for (let k=0; k<4; k++) {
    const v=order[k], x=20+(v%2)*47, y=41+Math.floor(v/2)*42;
    box(x, y, 43, 38, values[v], t => current(t)===k?'#ffe2ac':'white');
    const target=162+35*k;
    text(target,47,k,'dim');
    box(target-16, 62, 32, 32, t => t<end[k]?'·':values[v], t => t>=end[k]&&current(t)===k?'#ffebc2':'white');
    const bend=144+11*k;
    const from = v < 2 ? 'M'+(x+21.5)+' 41V32H'+(123+9*v)+'V' : 'M'+(x+21.5)+' 121V';
    const link = wire(from+bend+'H'+target+'V96', 'guide');
    travel(link, start[k], end[k], values[v]);
  }
  text(147, 200, transpose?'(i, j) → (j, i)':'(i, j) → (i, j)', 'note');
  const labels = [tr('循环','Loop'),tr('坐标','Index'),tr('数值','Value'),tr('输出','Output')];
  for (let k=0; k<4; k++) {
    const x = [35,115,190,256][k];
    text(x, 227, labels[k],'dim');
    text(x, 251, t => {
      const n = current(t), v = order[n];
      return [coord(n), coord(v), values[v], 'y['+n+']'][k];
    }, 'letter');
    if(k<3)wire('M'+[61,141,202][k]+' 251h23');
  }
  return 271;
});
