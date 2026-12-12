flowPair(({box, wire, text, travel, tr}, eager, a) => {
  const first = a ? 0 : 1, order = eager ? [first, 1-first] : [0, 1];
  const data = [[3,4,'S₁'], [7,8,'S₁']], start = [first && !eager ? 4.3 : 3.4, 6.25];
  const output = [];
  for (let i = 0; i < 2; i++) {
    const x = 52 + 110*i, at = start[order.indexOf(i)];
    text(x, 16, 'AB'[i], 'letter');
    box(x-45, 31, 90, 30, t => {
      if (t < (first === i ? 1 : 4.15)) return tr('等待', 'Waiting');
      return data[i].filter((_, k) => t < at + .63*k).join('  ') || '·';
    });
    const input = wire('M'+x+' 61V84L'+(i ? 164 : 85)+' 119');
    data[i].forEach((value, k) => travel(input, at+.63*k, at+.63*k+.54, value));
  }
  if (!eager) {
    text(253, 16, tr('选择', 'Select'), 'note');
    box(221, 31, 64, 30, 'A → B', '#e6f3fc');
    const sel = wire('M253 61V89L218 119','control');
    travel(sel, .45, 1.15, 'A', true);
    travel(sel, 5.58, 6.22, 'B', true);
  }
  box(42, 120, 200, 34, t => {
    const who = eager ? 'EagerMerge' : 'Reassemble';
    if (t < (eager ? 1 : 1.15) || t > 8.1) return who;
    return who + '   ·   ' + 'AB'[order[Number(t >= 6.22)]];
  }, '#f2f5f7');
  const path = wire(eager ? 'M97 154V223' : 'M147 154V223');
  const outX = eager ? 97 : 147;
  order.forEach((id, n) => data[id].forEach((v, k) => {
    const at = start[n]+.63*k+.59;
    const value = !eager && k === 2 ? 'S₂' : v;
    travel(path, at, at+.59, value);
    output.push({time:at+.59, value});
  }));
  box(outX-89, 224, 178, 32, t => output.filter(d => t>=d.time).map(d => d.value).join('  ') || '·', '#fff2d2');
  text(outX, 274, tr('数据流', 'Data stream'));
  if (eager) {
    const source = wire('M214 154V184H242V223', 'control');
    order.forEach((id, n) => travel(source, start[n]+.59, start[n]+1.18, 'AB'[id], true));
    box(202, 224, 80, 32, t => order.filter((id,n) => t>=start[n]+1.18).map(i=>'AB'[i]).join('   ') || '·', '#e6f3fc');
    text(242, 274, tr('来源流', 'Selectors'), 'note');
  }
  return 290;
});
