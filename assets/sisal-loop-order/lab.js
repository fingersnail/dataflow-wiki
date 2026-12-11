"use strict";
let modelView;
const english = document.documentElement.lang === "en";
const word = (zh, en) => english ? en : zh;
const input = id => document.getElementById(id).valueAsNumber;
const value = (id, text) => { document.getElementById("v-" + id).textContent = text; };
const empty = "—";
let items,squares,prefix;
function reset(){items=Array.from({length:5},(_,k)=>input("x")+k);squares=Array(5).fill(null);prefix=Array(5).fill(null);}
function advance(){const k=input("j")-1;squares[k]=items[k]**2;
    if(k>0&&prefix[k-1]===null)return word("平方已可用；前缀等待前一轮。","Square available; prefix waits for its predecessor.");
    prefix[k]=(k===0?0:prefix[k-1])+items[k];
}
function collection() {
    const mode = document.getElementById("mask").value;
    const indices = items.map((_, k) => k + 1).filter(j =>
        !(mode === "first" && j === 1 || mode === "omit" && j === 2));
    return {
        indices,
        values: indices.map(j => squares[j - 1]),
        complete: squares.every(v => v !== null)
    };
}
function render(){
    const result = collection();
    value("return", result.complete
        ? result.indices[0] + "…" + (result.indices[0] + result.values.length - 1) + "  [" + result.values.join(", ") + "]"
        : empty);
    modelView?.();
    const list=a=>"["+a.map(v=>v??empty).join(", ")+"]";value("a",list(items));value("map",list(squares));value("prefix",list(prefix));const k=prefix.indexOf(null);value("need",k<0?empty:"J="+(k+1));}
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
document.getElementById("mask").addEventListener("change",render);
update("reset");

const modelScript = document.createElement("script");
modelScript.src = "../process-diagrams/model-view.js";
modelScript.onload = () => {
    modelView = window.mountModelView(({scene, node, cell, line, strip, label, rect, local}) => {
        scene(324,local("每列代表一次迭代。蓝色输入可以独立产生本列平方；下排前缀和还必须收到左邻的结果。先选较大下标即可观察差别。","Each column is one iteration. A blue input can produce its square independently. A prefix sum also needs its left neighbour’s result. Try a later index first."));
        label(10,27,"j");
        label(10,57,"A[j]");label(10,114,"A²");label(10,177,"Σ");
        items.forEach((v,i)=>{
            const x=62+i*68;
            label(x+22,25,i+1,"middle");
            cell(x,39,42,v,"value");
            line([[x+21,66],[x+21,88]],squares[i]===null?"empty":"value");
            cell(x,95,42,squares[i],squares[i]===null?"empty":"done");
            line([[x+43,53],[x+50,53],[x+50,145],[x+21,145],[x+21,153]],prefix[i]===null?"empty":"value",true);
            cell(x,158,42,prefix[i],prefix[i]===null?"empty":"ready");
            if(i<4)line([[x+43,171],[x+64,171]],prefix[i]===null?"empty":"ready");
        });
        const {indices, values: contributors, complete} = collection();
        label(10,200,local("Σ · 各轮 s 的计算记录","Σ · Record of s at each iteration"));
        label(398,200,"value of s = " + (prefix[4] ?? "…"),"end","#303a49",14,128);
        label(10,228,local("源 j","Source j"));
        label(10,253,local("结果下标","Result index"));
        label(10,285,local("返回值","Return"));
        indices.forEach((sourceIndex, offset) => {
            const x = 112 + offset * 56;
            label(x + 23, 228, sourceIndex, "middle");
            label(x + 23, 253, indices[0] + offset, "middle");
            cell(x, 266, 46, complete ? contributors[offset] : "…", complete ? "done" : "empty");
        });
        if (!complete) label(204,315,local("平方是中间贡献，循环结束时返回数组","Squares are contributions. The loop returns the array at the end."),"middle","#303a49",14,390);
    });
    modelView();
};
document.head.append(modelScript);
