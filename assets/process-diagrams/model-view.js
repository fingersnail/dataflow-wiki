(() => {
// SVG drawing primitives shared by the interactive model experiments.
const ns = "http://www.w3.org/2000/svg";
const ink = {
    empty: ["#fff", "#9099a8", "#36404f"],
    value: ["#e7f1fe", "#3868a4", "#193f72"],
    ready: ["#e1f4ed", "#29805e", "#174e3d"],
    wait: ["#fff1d9", "#a16b18", "#71490e"],
    done: ["#eeebfa", "#76619a", "#473961"]
};

function add(parent, tag, attrs, text) {
    const el = document.createElementNS(ns, tag);
    for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
}

function mount(paint) {
    const figure = document.createElement("figure");
    figure.className = "model-diagram";
    const svg = add(figure, "svg", {role:"img",width:"100%"});
    const caption = document.createElement("figcaption");
    figure.append(caption);
    const values = document.querySelector("#controls dl");
    document.getElementById("controls").prepend(figure);
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = document.documentElement.lang === "en" ? "Inspect all values" : "查看全部数值";
    values.before(details);
    details.append(summary, values);
    const status = document.querySelector("#status");
    if (status) details.before(status);
    const local = (zh, en) => document.documentElement.lang === "en" ? en : zh;
    let labelScale = 1;
    function label(x,y,t,align="start",c="#303a49",size=14,maxWidth) {
        const item = add(svg,"text",{x,y,"text-anchor":align,fill:c,"font-size":size * labelScale},t);
        if (maxWidth && item.getComputedTextLength() > maxWidth) {
            item.setAttribute("textLength",maxWidth);
            item.setAttribute("lengthAdjust","spacingAndGlyphs");
        }
        return item;
    }
    const rect = (x,y,w,h,tone,rx=5) => add(svg,"rect",{x,y,width:w,height:h,rx,fill:ink[tone][0],stroke:ink[tone][1],"stroke-width":1.5});
    function node(x,y,w,title,data,tone="empty") {
        rect(x,y,w,42,tone);
        label(x+w/2,y+16,title,"middle",ink[tone][2],13,w-7);
        label(x+w/2,y+34,data??"∅","middle",ink[tone][2],15,w-7);
    }
    function cell(x,y,w,t,tone="value",h=25) {
        rect(x,y,w,h,tone,4);
        label(x+w/2,y+h/2+5,t??"∅","middle",ink[tone][2],14,w-5);
    }
    function line(points,tone="empty",dash=false,arrow=true) {
        add(svg,"polyline",{points:points.map(p=>p.join(",")).join(" "),fill:"none",stroke:ink[tone][1],"stroke-width":2,
            "stroke-linejoin":"round","stroke-dasharray":dash?"5 4":"none",...(arrow?{"marker-end":"url(#to-"+tone+")"}:{})});
    }
    function strip(x,y,w,values,{capacity=values.length,tone="value",limit=8}={}) {
        const n=Math.max(1,capacity,values.length);
        const shown=n>limit?[...Array.from({length:limit-2},(_,i)=>i),-1,n-1]:Array.from({length:n},(_,i)=>i);
        const step=Math.min(49,w/shown.length);
        shown.forEach((i,j)=>{
            if(i===-1){label(x+(j+.5)*step,y+18,"…","middle");return;}
            const v=values[i];
            cell(x+j*step,y,step-3,v??"·",v==null?"empty":typeof tone==="function"?tone(i):tone);
        });
    }
    function scene(height,description) {
        svg.setAttribute("viewBox","0 0 408 "+height);
        svg.setAttribute("aria-label",description);
        caption.textContent=description;
    }
    const painter={scene,node,cell,line,strip,label,rect,local};
    function refresh() {
        labelScale = figure.clientWidth < 330 ? 1.2 : 1;
        svg.replaceChildren();
        const defs=add(svg,"defs",{});
        for (const [key,colors] of Object.entries(ink)) {
            const marker=add(defs,"marker",{id:"to-"+key,viewBox:"0 0 8 8",refX:7,refY:4,markerWidth:5,markerHeight:5,orient:"auto"});
            add(marker,"path",{d:"M0,0 L8,4 L0,8 Z",fill:colors[1]});
        }
        paint(painter);
    }
    const observer = new ResizeObserver(() => {
        if (labelScale !== (figure.clientWidth < 330 ? 1.2 : 1)) refresh();
    });
    observer.observe(figure);
    return refresh;
}

window.mountModelView = mount;
})();
