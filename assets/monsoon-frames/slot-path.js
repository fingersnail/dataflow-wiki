// The simulator supplies the current and previous frame contents. Keep every
// allocated address at the same position, including after an explicit release.
(() => {
  const { tr, experiments } = window.systemArt;
  experiments['monsoon-frames'] = (drawing, row, settings, step, rows) => {
    const arrival = /^([A-D])\.([LR])\s*=\s*(\d+)/.exec(row[0]);
    const slotValues = text => Array.from(text.matchAll(/(\d+) → (∅|\d+)/g), match => match[2]);
    const previous = slotValues(rows[Math.max(step - 1, 0)][1]);
    const current = slotValues(row[1]);
    const allocated = Number(row[4]) > 0;
    const selected = arrival ? arrival[1].charCodeAt(0) - 65 : -1;
    const old = previous[selected];
    const matched = arrival && old && old !== '∅';
    drawing.node(8, 6, 173, tr('到达令牌 · PORT', 'Arriving token · PORT'), arrival ? row[0] : '—');
    drawing.node(226, 6, 194, 'FP + Δ', arrival ? (selected + 1) * 100 + ' + 3' : '—');
    drawing.path([[181,30],[225,30]], Boolean(arrival));
    for (let i = 0; i < settings.calls; i++) {
      const x = i % 2 === 0 ? 8 : 225;
      const y = 94 + Math.floor(i / 2) * 64;
      const address = (i + 1) * 100 + 3;
      const valid = allocated && current[i] !== '∅';
      const contents = !allocated ? tr('已归还', 'Released') : valid ? 'P=1 · ' + current[i] : 'P=0 · —';
      drawing.node(x, y, 177, String.fromCharCode(65 + i) + ' · ' + address, contents, valid ? 'held' : 'dim');
      if (selected === i) {
        // The aisle between columns reaches either row without crossing a slot.
        const side = i % 2 === 0 ? x + 177 : x;
        drawing.path([[310,54],[310,68],[208,68],[208,y+12],[side,y+12]], true)
          .setAttribute("stroke-dasharray", "4 3");
      }
    }
    const y = settings.calls > 2 ? 235 : 180;
    const ordered = !matched ? '—' : arrival[2] === 'L' ? arrival[3] + ' − ' + old : old + ' − ' + arrival[3];
    drawing.node(8, y, 175, 'ALU · L − R', ordered);
    if (matched) {
      const side = selected % 2 === 0 ? 185 : 225;
      const from = 130 + Math.floor(selected / 2) * 64;
      drawing.path([[side,from],[197,from],[197,y-11],[100,y-11],[100,y]], true);
    }
    drawing.path([[183,y+24],[224,y+24]], Boolean(matched));
    drawing.node(225,y,194,tr('已发结果','Results sent'),row[3]);
    drawing.text(12,y+74,tr('同时占槽峰值','Peak full slots')+' = '+row[2], 'note', 405);
  };
})();
