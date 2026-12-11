import {el, t} from "../../site.js";
import {comparison} from "../../../assets/execution-order/compare.js";
export function home(main) {
  main.className = "home";
  const intro = el("div", null, "intro");
  intro.append(el("h1", t("数据流架构：数据的到来决定计算的时机", "Dataflow architecture: data arrival determines when computation starts.")),
    el("p", t("与控制流架构对比：指令的到来决定计算的时机", "In control-flow architecture, instruction arrival determines when computation starts.")));
  main.append(intro);
  comparison(main);
}
