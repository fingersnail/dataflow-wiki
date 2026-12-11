---
kb_id: information_3bc7ca5855eb
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:28:26.703Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:31:44.126Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1145/74926.74931
    - https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf
    - https://museum.ipsj.or.jp/guide/pdf/magazine/IPSJ-MGN430211.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# EM-4 and Strongly Connected Arcs

EM-4 is a dataflow multiprocessor developed at Japan’s Electrotechnical Laboratory. Its compiled graphs can connect nodes by strongly connected arcs to form a block. During block execution on one PE, eligible internal nodes have exclusive access to execution there and intermediates can stay in registers. The arc denotes an execution convention that applies even to a one-way producer–consumer edge. [Sakai et al., EMC-R paper, §2.2](https://doi.org/10.1145/74926.74931)

## Why can a two-step chain form a block?

Take a subgraph computing `u=x+1, v=2u`. Only x comes from outside and both constants are ready. Grouping the operations lets the add enable the multiply in a local sequence. With an ordinary arc, the same 5 travels as a packet to a separately enabled instruction. The middle two rows show alternative mappings of the same computation.

![Follow the intermediate 5 over an ordinary arc or a strongly connected arc.](@asset/em4-strong-arcs/trace.en.html?instance=em4-strong-arcs)

| Event | First node | Intermediate location | Second node |
| --- | --- | --- | --- |
| Set x=4 | x+1 | — | 2×? |
| Use an ordinary arc | 5 | Token packet 5 | Await packet |
| Use a strongly connected arc | 5 | PE register 5 | Eligible in block |
| Produce the output | — | Consumed | 10 |

## How does the PE resume ordinary execution?

The EMC-R processing element supports a packet-based circular pipeline and register-based execution inside a block. Data dependencies still govern eligibility. When all external inputs have arrived and the block has exhausted its firable nodes, the PE leaves the strongly connected state. This two-node placement saves an intermediate packet transfer. Actual throughput depends on placement and resources. [EM-4 system paper, sections 2.1.2–2.1.3](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=2)

Japan's SIGMA-1 was a distinct dataflow project. Gao and Dennis mention it in section 1.3.3 as part of the history of tagged machines. Its processor and experiments have their own historical record. [Information Processing Society of Japan](https://museum.ipsj.or.jp/guide/pdf/magazine/IPSJ-MGN430211.pdf)
