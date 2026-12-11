/* Geometry shared by the system diagrams. Coordinates stay identical across the two languages. */
(() => {
  const ns = "http://www.w3.org/2000/svg";
  const tr = (zh, en) => document.documentElement.lang.startsWith("zh") ? zh : en;
  const empty = value => value === undefined || value === null || ["", "∅", "—", "-"].includes(String(value).trim());
  const tokens = (value, sep = /\s*,\s*/) => empty(value) ? [] : String(value).split(sep);
  let serial = 0;
  function drawing(label) {
    const id = "sys-tip-" + (++serial);
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
    let bottom = 80, width = 442;
    function el(name, attrs, parent=svg) {
      const element = document.createElementNS(ns, name);
      for (const [key, val] of Object.entries(attrs)) element.setAttribute(key, val);
      parent.append(element);
      return element;
    }
    const defs = el("defs", {});
    const marker = el("marker", {id, viewBox:"0 0 8 8",refX:7,refY:4,markerWidth:6,markerHeight:6,orient:"auto"},defs);
    el("path",{d:"M0 1 L7 4 L0 7",fill:"none",stroke:"#647083"},marker);
    function text(x,y,value,cls="value",width=440) {
      const node=el("text",{x,y,class:cls});
      node.textContent = String(value ?? "—");
      bottom = Math.max(bottom,y+13);
      // Keep exact short register values visible. Longer event prose belongs in the caption.
      const length = [...node.textContent].reduce((n,c)=>n+(c.charCodeAt(0)>255?13:7),0);
      if (length > width) {
        node.setAttribute("textLength",width);
        node.setAttribute("lengthAdjust","spacingAndGlyphs");
      }
      return node;
    }
    function box(x,y,w,h,cls="box") {
      bottom=Math.max(bottom,y+h+12);
      return el("rect",{x,y,width:w,height:h,rx:6,class:"box "+cls});
    }
    function path(points,active=false) {
      const shape=el("polyline",{points:points.map(p=>p.join(",")).join(" "),class:"wire"+(active?" moving":""),"marker-end":"url(#"+id+")"});
      for(const [,y] of points) bottom=Math.max(bottom,y+12);
      return shape;
    }
    function node(x,y,w,title,value,cls) {
      box(x,y,w,48,cls ?? (empty(value)?"dim":"active"));
      text(x+8,y+17,title,"name",w-15);
      text(x+8,y+37,empty(value)?"—":value,"value",w-15);
    }
    function stack(x,y,w,title,items,theme="held") {
      text(x,y+11,title,"name",w);
      const values=items.length?items:["∅"];
      values.forEach((v,i)=>{
        const pos=y+20+i*27;
        box(x,pos,w,23,empty(v)?"dim":theme);
        text(x+8,pos+16,v,"value",w-15);
      });
    }
    function slots(x,y,w,title,values,theme="active") {
      text(x,y+12,title,"name",w);
      const a=values.length?values:["∅"];
      const unit=w/a.length;
      a.forEach((v,i)=>{
        box(x+i*unit,y+20,unit-4,29,empty(v)?"dim":theme);
        text(x+i*unit+5,y+40,v??"∅","value",unit-14);
      });
    }
    const fitWidth = value => { width = value; };
    const finish = () => { svg.setAttribute("viewBox", `0 0 ${width} ${bottom+4}`); return svg; };
    return {el,text,box,path,node,stack,slots,fitWidth,finish};
  }
  window.systemArt = {drawing,tr,empty,tokens};
})();
