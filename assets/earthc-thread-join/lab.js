"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let mem,u,v,ans,alias;
function init(x,mode){mem=x;u=v=ans=null;alias=mode;}
function reset(){init(2,false);}
function advance(a){if(a==="alias"||a==="pure"){init(input("initial"),a==="alias");return;}
 if(a==="F"&&u===null){u=mem+3;if(alias)mem=u;}
 if(a==="G"&&v===null){if(alias&&u===null)return word("G 必须等 F 写完该位置。","G waits for F to write this location.");v=2*mem;}
 if(a==="J"){if(u===null||v===null)return word("J 等待缺少的结果。","J awaits missing results.");ans=u-v;}}
function render(){
    modelView?.();
    value("mem",mem);value("slots",[u,v].map(x=>x??empty).join(" / "));value("deps",Number(u===null)+Number(v===null));value("ans",ans??empty);}
function update(action) {
    const invalid = [...document.querySelectorAll("input")].find(el => !el.validity.valid || !Number.isSafeInteger(el.valueAsNumber));
    if (invalid && action !== "reset") { invalid.reportValidity(); return; }
    const result = action === "reset" ? reset() : advance(action);
    render();
    document.getElementById("status").textContent = result || "";
}
document.getElementById("controls").hidden = false;
document.querySelector("nav").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (button) update(button.dataset.action);
});
update("reset");

const modelScript = document.createElement("script");
modelScript.src = "../process-diagrams/model-view.js";
modelScript.onload = () => {
    modelView = window.mountModelView(({scene, node, cell, line, strip, label, rect, local}) => {
        scene(193,local("实线传递 F、G 的返回值。两个线程访问同一个可写位置时，还会出现 F 写完才能执行 G 的依赖。","Solid arrows carry F and G results. If the threads share a writable location, G additionally waits for F’s store."));
        node(10,75,76,local("位置 M","Cell M"),mem,"value");
        [0,1].forEach(i=>{
            const y=i?124:27,vv=i?v:u;
            line([[87,96],[102,96],[102,y+20],[121,y+20]],i&&alias&&u===null?"wait":"value");
            node(123,y,83,i?"G · 2M":"F · M+3",vv,vv!==null?"done":i&&alias&&u===null?"wait":"ready");
            line([[207,y+20],[241,y+20],[241,96],[276,96]],vv!==null?"value":"empty");
        });
        if(alias){line([[162,71],[162,119]],u===null?"wait":"ready",true);label(169,101,local("写后读","RAW"));}
        node(278,75,113,"J · F−G",ans,ans!==null?"done":u!==null&&v!==null?"ready":"wait");
    });
    modelView();
};
document.head.append(modelScript);
