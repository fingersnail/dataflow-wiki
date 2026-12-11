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

EM-4 is a dataflow multiprocessor developed at Japan’s Electrotechnical Laboratory. An ordinary arc carries a result to its consumer in an addressed token packet. A block formed by strongly connected arcs runs on one processing element (PE) and can keep intermediate values in its registers. When a node executes and produces a result on a strongly connected arc, its block gains exclusive use of the PE. A node becomes ready when every input arc has a token. During exclusive execution the PE may run only ready nodes of this block. A multiply in the block still waits for the add that supplies its operand. A one-way producer-to-consumer edge can be a strongly connected arc without a return edge. [Sakai et al., An Architecture of a Dataflow Single Chip Processor, §2.2 and Fig. 1](https://web.archive.org/web/20240416192600id_/https://course.ece.cmu.edu/~ece742/f12/lib/exe/fetch.php?media=sakai_dataflow89.pdf#page=2)

[Illustrated article with static diagrams and step-by-step examples](index.en.html)

![Which stages carry an ordinary packet and which stages are shared with register execution?](@asset/em4-strong-arcs/wiring.en.svg)

 [Sakai et al. 1989 §2.2; Sakai et al. 1991 §2.1.4 Fig. 2](https://web.archive.org/web/20240416192600id_/https://course.ece.cmu.edu/~ece742/f12/lib/exe/fetch.php?media=sakai_dataflow89.pdf#page=2) · [Primary source](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=3)

## Which path carries the intermediate 5?

Node A computes u = x + 1 and node B computes 2 × u. Set x = 4 with constants 1 and 2 ready. Both placements start here. On the ordinary arc, A sends 5 in a packet addressed to B. While it is in transit B has only 2. Inside the block, A leaves 5 in a register on the same PE, where B can read it. Change the edge mapping or replace the constant multiplier with a late external input in the diagram. Each choice starts from x = 4.

![Switch between packet and register delivery, then change when the multiplier arrives.](@asset/em4-strong-arcs/trace.en.html?instance=em4-strong-arcs)

| Delivery of u | Immediately after A produces 5 | When B becomes ready | After the multiply |
| --- | --- | --- | --- |
| Ordinary arc | A packet addressed to B carries 5. In transit, it leaves B with only the constant 2 | The packet arrives. B has both 5 and 2 | B emits 10. The PE stays in ordinary mode throughout |
| Strongly connected arc | A writes 5 into a register on the same PE. The block holds the PE | Both the register holding 5 and the constant 2 are available | B reads 5 and emits 10. All external inputs have arrived and no block node can fire, so the PE leaves exclusive mode |

## Who can use the PE while an external multiplier is late?

Let B compute v = y × u. Suppose an unrelated node D is ready on this PE. Only x = 4 has arrived, enough for A to add its constant 1. Read down the table for one execution of the strongly connected block.

| Event | B’s inputs and output | Which node may execute on this PE? |
| --- | --- | --- |
| A executes and writes u = 5 to a register while external y is in transit | B lacks y. Output is empty | No block node is ready. D must wait too. The missing external token keeps the block on the PE |
| y = 3 arrives | B can read 5 and 3. Output is still empty | Only B in this block may execute. All external inputs are present, but the ready node keeps the block on the PE |
| B reads 5 from the register and multiplies by 3 | v = 15 | All external inputs have arrived and block work is exhausted. Exclusive mode ends and D becomes eligible again |

With the same dependence mapped to an ordinary arc, B still needs both y and u. During the wait the PE may execute the ready node D. [Sakai et al., Architectural Design of a Parallel Supercomputer EM-5, §2.1.2](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=2)

### How does an ordinary packet find a waiting operand?

The ordinary EMC-R circular pipeline accepts packets. Direct matching uses an address to find the waiting position in an operand segment. If a partner is missing, the first operand is stored there. When its partner is present, the operands proceed to execution. For the edge grouped into a block here, register delivery removes the intermediate packet’s trip through that path. [Architectural Design of a Parallel Supercomputer EM-5, §2.1.3 and Fig. 1](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=2)

On the EMC-R chip, the ordinary packet path links the packet to its instruction template, matches operands, fetches and decodes the instruction, and executes it. The register path shares the last two stages. Keeping u local saves packet processing on this edge. The multiply still uses instruction fetch and execution. [Architectural Design of a Parallel Supercomputer EM-5, §2.1.4 and Fig. 2](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=3)

### Why not make the entire program one block?

Eligible internal nodes hold exclusive use of the processing element during block execution. Keeping a chain together exploits locality. Putting independent branches on that same element could instead serialize work available elsewhere. A block also needs sufficient local registers, and external inputs still arrive through the ordinary mechanism. This experiment partitions a chain of alternating increments and doublings into contiguous blocks of bounded length. It assumes no outside consumers of intermediates and no register spills. The count covers only packet transfers across internal block boundaries, excluding initial input and final output. Packets saved do not directly measure speedup.

![Change block length and trace register and packet edges](@asset/em4-strong-arcs/experiment.en.html?instance=em4-strong-arcs-lab)

Without scripts: Six operations on 4 give 5, 10, 11, 22, 23 and 46. Single-operator blocks require five intermediate packets. Three-operator blocks cross just one boundary, carrying 11, and still output 46.

## SIGMA-1 and the origins of EM-4

Kei Hiraki describes SIGMA-1 at the Electrotechnical Laboratory as a dynamic dataflow machine using tagged tokens. Its 128-processor system began operating in 1988. EM-4’s strongly connected arcs address a specific execution problem within a dataflow graph: a group of dependent nodes can hold one PE and pass values through its registers. [Kei Hiraki, IPSJ historical account, pp. 1–2](https://museum.ipsj.or.jp/guide/pdf/magazine/IPSJ-MGN430211.pdf)
