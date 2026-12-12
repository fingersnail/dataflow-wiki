// Each diagram supplies two fixed layouts. Only the tokens and the state labels change.
function flowPair(draw) {
  const tr = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  const input = document.querySelector('select');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controls = document.querySelector('footer');
  const views = Array.from(document.querySelectorAll('figure'));
  let renders, frame, time, origin, running, visible = false;
  function layout(figure, variant) {
    let base = '', serial = 0;
    const changes = [];
    const id = 'end' + variant;
    function variable(render, value) {
      if (typeof value !== 'function') { base += render(value); return; }
      const key = id + '-' + serial++;
      base += '<g id="'+key+'"></g>';
      changes.push(svg => {
        const node = svg.querySelector('#'+key);
        let last;
        return t => {
          const next = value(t);
          if (next !== last) node.innerHTML = render(next);
          last = next;
        };
      });
    }
    const text = (x,y,v,cls='',align='middle') => variable(s =>
      '<text x="'+x+'" y="'+(y+4.5)+'" class="'+cls+'" text-anchor="'+align+'">'+s+'</text>',v);
    const box = (x,y,w,h,label='',fill='#fff') => {
      variable(c => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" stroke="#55616c" fill="'+c+'"/>',fill);
      if (label !== '') text(x+w/2,y+h/2,label);
    };
    const op = (x,y,r,v) => {
      base += '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="#333c48" stroke-width="1.5" fill="white"/>';
      text(x,y,v,'letter');
    };
    function wire(path, mode='data', visibleAt) {
      const key = id + '-' + serial++;
      base += '<path id="'+key+'" class="wire '+mode+'" d="'+path+'"'+
        (mode==='guide'?'':' marker-end="url(#'+id+')"')+'/>';
      if (visibleAt) changes.push(svg => {
        const edge = svg.querySelector('#'+key);
        return t => { edge.style.visibility = visibleAt(t) ? 'visible' : 'hidden'; };
      });
      return key;
    }
    const travel = (key,start,end,value,cool=false) => changes.push(svg => {
      const path = svg.querySelector('#'+key), length = path.getTotalLength();
      const dot = document.createElementNS(svg.namespaceURI,'g');
      dot.setAttribute('class',cool?'dot cool':'dot');
      dot.innerHTML = '<circle r="'+(String(value).length>1?12:9)+'"/><text y="4">'+value+'</text>';
      svg.append(dot);
      return t => {
        dot.style.display = t>=start && t<end ? '' : 'none';
        if (t<start || t>=end) return;
        const p = path.getPointAtLength(length*(t-start)/(end-start));
        dot.setAttribute('transform','translate('+p.x+' '+p.y+')');
      };
    });
    const height = draw({tr,text,box,op,wire,travel},variant,input.selectedIndex);
    const host = figure.querySelector('div');
    host.innerHTML = '<svg role="img" viewBox="0 0 294 '+height+'"><title>'+figure.querySelector('figcaption').textContent+
      '</title><defs><marker id="'+id+'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L7 4L1 7" fill="none" stroke="#414d59" stroke-width="1.1"/></marker></defs>'+base+'</svg>';
    const updates = changes.map(make => make(host.firstChild));
    return t => updates.forEach(fn => fn(t));
  }
  function show(t) { time=t; renders.forEach(render=>render(t)); }
  function tick(now) {
    if (origin == null) origin = now-time*1000;
    show(((now-origin)/1000)%11);
    frame=requestAnimationFrame(tick);
  }
  function seek(t, play=false) {
    cancelAnimationFrame(frame);
    origin=null;
    running=play;
    show(t);
    for (const button of controls.querySelectorAll('[data-stop]'))
      button.setAttribute('aria-pressed', String(!play && Number(button.dataset.stop)===t));
    if (visible && running) frame=requestAnimationFrame(tick);
  }
  function reset() {
    renders=views.map(layout);
    seek(reduced.matches?9:0,!reduced.matches);
  }
  controls.hidden=false;
  controls.onclick=e=>{
    if (e.target.dataset.stop) seek(Number(e.target.dataset.stop));
    if (e.target.id==='replay') seek(0,true);
  };
  input.onchange=reset;
  reduced.addEventListener('change',reset);
  reset();
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (running) seek(time,true);
  }).observe(document.querySelector('main'));
}
