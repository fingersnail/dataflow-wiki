"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let l,d,ii,t,queues,joined,peak,arr;
function start(lag,delay,stride){l=lag;d=delay;ii=stride;t=0;queues=[[],[]];joined=[];peak=0;arr=[];}
function reset(){start(3,0,1);}
function advance(a){if(a==="apply"){start(input("slow"),input("extra"),input("interval"));return;}
 if(joined.length===5)return;t++;
 arr=[1+d,l].map((delay,i)=>{const at=t-delay;if(at<0||at%ii||at/ii>=5)return empty;const id=at/ii+1;queues[i].push(id);return id;});
 while(queues[0].length&&queues[1].length){joined.push(queues[0].shift());queues[1].shift();}
 peak=Math.max(peak,queues[0].length+queues[1].length);}
function render(){
    modelView?.();
    value("time",t);value("arr",arr.join(" / ")||empty);value("q",queues.map(q=>"["+q.join(",")+"]").join(" / "));value("peak",peak);value("pairs",joined.join(", ")||empty);}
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
        scene(190, local("每列是一批输入。上排与下排的到达时刻分别由两条路径的延迟决定。绿色表示这批输入已在汇合点配对。","Each column follows one input. The two path delays set its arrival times. Green marks a pair that has reached the join."));
        const routes = [1+d, l];
        label(12,23,local("时钟","Clock")+" "+t);
        [0,1,2,3,4].forEach(i => label(117+i*60,23,"#"+(i+1),"middle"));
        routes.forEach((lag,r) => {
            const y=37+r*50;
            label(12,y+21,r===0?local("快路","Fast"):local("慢路","Slow"));
            for(let i=0;i<5;i++) {
                const when=i*ii+lag, paired=joined.includes(i+1);
                cell(91+i*60,y,53,"t="+when,paired?"ready":queues[r].includes(i+1)?"wait":"empty",29);
            }
        });
        label(12,154,local("配对","Joined"));
        strip(91,135,305,joined,{capacity:5,tone:"ready"});
        label(12,180,local("等待配对","Waiting")+"  "+queues.map(q=>q.map(n=>"#"+n).join(",")||"∅").join(" / "));
    });
    modelView();
};
document.head.append(modelScript);
