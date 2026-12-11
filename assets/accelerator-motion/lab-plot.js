// Shared SVG drawing primitives. Each experiment supplies geometry from its own model.
class LabPlot {
  constructor(description, height, width = 370) {
    const panel = document.getElementById("lab-figure");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", description);
    panel.replaceChildren(svg);
    this.svg = svg;
    this.width = width;
    this.height = height;
    this.mark("title", {}, description);
    const defs = this.mark("defs");
    const pattern = this.mark("pattern", {id:"hatch", width:5, height:5, patternUnits:"userSpaceOnUse"}, null, defs);
    this.mark("path", {d:"M-1 1l2 -2M0 5l5 -5M4 6l2 -2", stroke:"#a9afb9","stroke-width":1}, null, pattern);
  }
  static name(en, zh) { return document.documentElement.lang.startsWith("zh") ? zh : en; }
  mark(type, attrs = {}, value, parent = this.svg) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", type);
    for (const [key,val] of Object.entries(attrs)) node.setAttribute(key,val);
    if (value != null) node.textContent = value;
    parent.append(node);
    return node;
  }
  text(x,y,value,attrs={}) {return this.mark("text",{x,y,fill:"#232b36","font-size":13,"text-anchor":"middle",...attrs},value);}
  rect(x,y,w,h,fill="white",stroke="#6a7787",attrs={}) {
    return this.mark("rect",{x,y,width:w,height:h,fill,stroke,"stroke-width":1.2,...attrs});
  }
  circle(x,y,r,fill,stroke="#566477",attrs={}) {
    return this.mark("circle",{cx:x,cy:y,r,fill,stroke,...attrs});
  }
  path(d,stroke="#748093",attrs={}) {return this.mark("path",{d,stroke,fill:"none","stroke-width":1.6,...attrs});}
  line(x1,y1,x2,y2,color="#748093",attrs={}) {return this.path(`M${x1} ${y1}L${x2} ${y2}`,color,attrs);}
  arrow(x1,y1,x2,y2,color="#637288",attrs={}) {
    this.line(x1,y1,x2,y2,color,attrs);
    const angle=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
    this.mark("path",{d:"M-6 -3L0 0L-6 3",transform:`translate(${x2} ${y2}) rotate(${angle})`,stroke:color,fill:"none","stroke-width":1.6});
  }
  // Mark one actual transfer on the selected route. Resting dots remain for reduced motion.
  transit(d,color="#3265ab",delay=0) {
    const path=this.path(d,color,{"stroke-width":1.8}), end=path.getPointAtLength(path.getTotalLength());
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.circle(end.x,end.y,3.4,color,color);
      return;
    }
    const mark=this.circle(0,0,3.4,color,color,{opacity:0});
    const visibility=this.mark("set",{attributeName:"opacity",to:1,begin:"indefinite",dur:"1.2s",fill:"remove"},null,mark);
    const travel=this.mark("animateMotion",{path:d,begin:"indefinite",dur:"1.2s",fill:"freeze"},null,mark);
    if (travel.beginElementAt) {
      visibility.beginElementAt(delay);
      travel.beginElementAt(delay);
    } else {
      this.circle(end.x,end.y,3.4,color,color);
    }
  }
  // A single clock drives dependent transfers, computation and readouts. Replacing the
  // SVG after an input change also retires its outstanding animation frame.
  timeline(duration, draw) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(duration);
      return;
    }
    const start=performance.now();
    draw(0);
    const tick=now=>{
      if (!this.svg.isConnected) return;
      const time=Math.min(duration,Math.max(0,(now-start)/1000));
      draw(time);
      if (time<duration) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  chip(x,y,w,h,top,bottom,fill="white") {
    this.rect(x,y,w,h,fill,"#748093",{rx:4});
    this.text(x+w/2,y+h*.43,top,{"font-size":12});
    this.text(x+w/2,y+h*.81,bottom,{"font-weight":650});
  }
}
