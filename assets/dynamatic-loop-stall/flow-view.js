// Classic scripts also work in the article reader’s opaque-origin sandbox.
window.connectDynamaticView = snapshot => {
    const helper = document.createElement("script");
    helper.src = "../process-diagrams/model-view.js";
    helper.onload = () => connect(snapshot, window.mountModelView);
    document.head.append(helper);
};

function connect(snapshot, mount) {
    const draw=mount(({scene,node,cell,strip,line,label,local}) => {
        const {capacity,products,inputs,held,sum,lastEdge}=snapshot();
        scene(lastEdge===null?154:211,lastEdge===null
            ? local("乘法结果在有界队列中等待。比较后，暂存值需要被下游接收才能替换累加值。","Products wait in a bounded queue. After the comparison, the pending value replaces the accumulator only when the downstream stage accepts it.")
            : local("乘法结果在有界队列中等待比较。反馈端保留待交付的和；只有握手沿上 valid 与 ready 同时为 1，该值才成为新累加值。","Products wait in a bounded queue. Feedback holds the proposed sum. It becomes the new accumulator only on an edge with both valid and ready high."));
        node(12,23,75,"x · 5",inputs.at(-1)===undefined?"∅":inputs.at(-1)*5,inputs.length?"value":"empty");
        line([[88,44],[105,44]],products.length?"value":"empty");
        strip(108,32,177,products,{capacity,tone:"value"});
        line([[287,44],[309,44]],products.length?"value":"empty");
        node(311,23,84,"p > 10",products[0]===undefined?"∅":products[0]>10?"p":"+0",products.length?"ready":"empty");
        line([[352,67],[352,99],[296,99]],held===null?"empty":"value");
        node(193,78,99,local("待交付","Pending"),held,held===null?"empty":"wait");
        line([[190,99],[105,99]],lastEdge?.startsWith("1 / 1")?"ready":"empty");
        node(12,78,90,local("累加值","Sum"),sum,"ready");
        line([[58,123],[58,138],[351,138],[351,122]],"value",true);
        if (lastEdge === null) return;
        label(13,165,local("最近采样沿","Last sampled edge"));
        ["valid","ready",local("数据","data")].forEach((field,i)=>{
            label(13+i*132,194,field);
            const bit=lastEdge.split(" / ")[i];
            cell(60+i*132,176,57,bit,bit&&bit!=="—"&&bit!=="0"?"value":"empty");
        });
    });
    const observer=new MutationObserver(draw);
    observer.observe(document.querySelector("#controls dl"),{subtree:true,childList:true,characterData:true});
    draw();
}
