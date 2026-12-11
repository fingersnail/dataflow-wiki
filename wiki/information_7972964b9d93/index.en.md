---
kb_id: information_7972964b9d93
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:24:49.216Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:24:49.216Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf
    - https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf
  related: ["information_d778dcca2a51"]
  derived_from: []
  supersedes: []
---

# DynAX and the SWARM Runtime

DynAX was a research project on expressing concurrency, locality and resource needs on large heterogeneous systems. Gao and Dennis connect it with SWARM (SWift Adaptive Runtime Machine), a runtime developed by ET International. The project’s goals span programming models, compilation and scheduling. One concrete software operation is how a group of collaborating codelets tells its initiator that a result is available or the work was canceled. See *Dataflow Model of Computation*, §3.4, pp. 184–194. [Arteaga Molina, §2.2.3](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

## Completing one tile

A SWARM codelet complex groups codelets that cooperate on a task. Its initiator readies an entry codelet and supplies input and an optional chain instance describing how to continue. A private context frame can retain information across codelets. The figure traces successful and failed processing of the same tile as alternatives. [Suetterlein, ch. 6](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=104)

![Choose success or cancellation and inspect the continuation.](@asset/swarm-chain/trace.en.html?instance=swarm-chain)

| Event | Initiator | Codelet complex | Chain instance |
| --- | --- | --- | --- |
| Create a chain | Keep input live | — | run / cancel |
| Ready the entry codelet | Await outcome | Process tile A | Pending |
| Return normally | Receive result | Complete | run |
| Cancel on error | Receive cancellation | Terminated | cancel |
| Consume the chain | May continue | — | Consumed once |

## Which step corresponds to DARTS?

Running or canceling a chain is an application protocol here. The runtime chooses the thread that executes the continuation. A locale describes placement for work and storage, and ready work can wait at its scheduler. [DARTS](information_d778dcca2a51) also assigns ready work to threads, using threaded procedures and codelet queues to organize context and dispatch. A SWARM chain has different semantics from a DARTS dependency count.

Bibliography item [159] is the codelet model technical memo and [160] describes a model implementation. They provide project background. The branch convention in the table follows the SWARM chaining description in §3.4 of the primer. It provides a control trace without a performance measurement.
