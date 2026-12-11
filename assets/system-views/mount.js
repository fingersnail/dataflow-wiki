(() => {
  const {drawing, experiments, tr} = window.systemArt;
  const url=new URL(location.href);
  const parts=url.pathname.split("/");
  const machine=parts.at(-2);
  if(!experiments[machine]) return;
  const style=document.createElement("link");
  style.rel="stylesheet";style.href="../system-views/view.css";document.head.append(style);

  function figure() {
    const f=document.createElement("figure");
    f.className="system-view";
    return f;
  }
  function fold(element,title){
    const details=document.createElement("details");
    details.className="system-details";
    const summary=document.createElement("summary");summary.textContent=title;
    element.before(details);details.append(summary,element);
  }
  function stepper(form,before){
    const nav=document.createElement("nav");
    nav.className="system-stepper";
    const previous=document.createElement("button"),next=document.createElement("button");
    const range=document.createElement("input"),index=document.createElement("output");
    previous.type=next.type="button";range.type="range";range.min="0";range.max="0";range.value="0";
    previous.id="prev";next.id="next";range.id="step";index.id="position";
    range.setAttribute("aria-label",tr("事件","Event"));
    previous.textContent=tr("上一步","Previous");next.textContent=tr("下一步","Next");
    nav.append(previous,range,index,next);before.before(nav);
    function sync(){
      previous.disabled=range.valueAsNumber===0;next.disabled=range.valueAsNumber>=Number(range.max);
      index.textContent=range.value+" / "+range.max;
    }
    function move(delta){
      range.value=String(range.valueAsNumber+delta);
      range.dispatchEvent(new Event("input",{bubbles:true}));
    }
    previous.onclick=()=>move(-1);next.onclick=()=>move(1);
    form.addEventListener("reset",()=>{range.value="0";});
    return {range,sync};
  }
  function arrangeLab(form, stage, range) {
    form.classList.add("system-lab");
    const fields=form.querySelector("fieldset");
    const generated=range.closest(".system-stepper");
    const nav=generated || form.querySelector("nav");
    const previous=nav.querySelector("#prev") || nav.querySelector("button");
    const next=nav.querySelector("#next") || nav.querySelector("button:last-child");
    const reset=form.querySelector('button[type="reset"]');
    const count=nav.querySelector("output") || form.querySelector("#position");
    const oldLabel=range.closest("label");
    const scrubber=document.createElement("label");
    scrubber.className="system-scrubber";
    range.setAttribute("aria-label",tr("选择步骤","Choose step"));
    scrubber.append(range);
    if(count)scrubber.append(count);
    if(oldLabel)oldLabel.remove();

    nav.classList.add("system-stepper");
    nav.setAttribute("aria-label",tr("浏览当前实验的各步","Navigate experiment steps"));
    nav.replaceChildren(previous,scrubber,next);
    if(reset){
      reset.setAttribute("aria-label",tr("重置实验","Reset experiment"));
      reset.title=tr("重置实验","Reset experiment");
      reset.textContent="↺";
      nav.append(reset);
    }
    form.prepend(stage);
    stage.after(nav);
    if(fields){
      const options=document.createElement("details");
      options.className="system-options";
      const summary=document.createElement("summary");
      summary.textContent=tr("实验参数","Parameters");
      const legend=fields.querySelector("legend");
      if(legend)legend.classList.add("system-sr-only");
      options.append(summary,fields);
      nav.after(options);
    }
  }
  const form=document.querySelector("form");
  if(form && form.querySelector("table")){
    const table=form.querySelector("table");
    const f=figure();table.before(f);
    const existing=document.querySelector("#step");
    const generated=existing?null:stepper(form,f);
    const range=existing??generated.range;
    arrangeLab(form,f,range);
    fold(table,existing?tr("对照基准状态表","Compare with the reference run"):tr("查看完整事件表","Show the full event trace"));
    function paint(){
      const settings=Object.fromEntries([...form.querySelectorAll("[name]")].map(field=>[field.name,Number(field.value)]));
      const tabular=typeof window.simulate!=="function";
      // The original lab either exposes its simulator or prints one table row per event.
      // Read those results so the figure and the author's arithmetic always agree.
      const rows=tabular?Array.from(table.tBodies[0].rows,row=>Array.from(row.cells,cell=>cell.textContent)):window.simulate(settings);
      if(!rows.length) return;
      if(generated){
        range.max=rows.length-1;
        generated.sync();
      }
      const step=Math.min(range.valueAsNumber,rows.length-1),r=rows[step];
      const title=tr("当前实验状态","Current experimental state")+" · "+r[0];
      const g=drawing(title);
      experiments[machine](g,r,settings,step,rows,tabular);
      const caption=document.createElement("figcaption");
      caption.className="system-event";
      const eventLabel=String(r[0]);
      const graphic=g.finish();
      if(/^\d+$/.test(eventLabel)) {
        f.replaceChildren(graphic);
      } else {
        caption.textContent=eventLabel;
        f.replaceChildren(graphic,caption);
      }
    }
    let pending=false;
    function schedule(){
      if(pending)return;pending=true;
      requestAnimationFrame(()=>{pending=false;paint();});
    }
    if (machine === "trips-block-commit") matchMedia("(max-width: 440px)").addEventListener("change",schedule);
    form.addEventListener("input",schedule);
    form.addEventListener("click",schedule);
    form.addEventListener("reset",schedule);
    paint();
    return;
  }
})();
