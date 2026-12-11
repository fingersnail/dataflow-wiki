---
kb_id: information_3bc7ca5855eb
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:28:26.703Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:30:31.878Z"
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

[Illustrated article with static diagrams and step-by-step examples](index.en.html)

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

Japan's SIGMA-1 was a distinct dataflow project. Its processor and experiments have their own historical record. [Information Processing Society of Japan](https://museum.ipsj.or.jp/guide/pdf/magazine/IPSJ-MGN430211.pdf)

## Ordinary circulation and exclusive execution within a block

### Which delivery does a strongly connected arc change?

An EM-4 EMC-R processing element can accept packets on its ordinary dataflow path, match operands at their locations and execute instructions. A suitable group connected by strongly connected arcs can retain intermediates in local registers, reducing repeated packet creation, reception and matching. “Strongly connected” describes an architectural arc convention here. It does not require mutual reachability in the graph-theoretic sense: a one-way producer-to-consumer edge can use it. The block still needs its external inputs, and an internal node still needs its operands. [Sakai et al., EM-4 design principles, §§2.1.2–3](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=2)

### Why not make the entire program one block?

Eligible internal nodes hold exclusive use of the processing element during block execution. Keeping a chain together exploits locality. Putting independent branches on that same element could instead serialize work available elsewhere. A block also needs sufficient local registers, and external inputs still arrive through the ordinary mechanism. This experiment partitions a chain of alternating increments and doublings into contiguous blocks of bounded length. It assumes no outside consumers of intermediates and no register spills. The count covers only packet transfers across internal block boundaries, excluding initial input and final output. Packets saved do not directly measure speedup.

![Change block length and trace register and packet edges](@asset/em4-strong-arcs/experiment.en.html?instance=em4-strong-arcs-lab)

Without scripts: Six operations on 4 give 5, 10, 11, 22, 23 and 46. Single-operator blocks require five intermediate packets. Three-operator blocks cross just one boundary, carrying 11, and still output 46.
