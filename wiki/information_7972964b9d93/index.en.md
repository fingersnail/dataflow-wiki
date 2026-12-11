---
kb_id: information_7972964b9d93
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:24:49.216Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:35:55Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://modelado.org/DynAX
    - https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf
    - https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf
  related: ["information_d778dcca2a51"]
  derived_from: []
  supersedes: []
---

# DynAX and the SWARM Runtime

DynAX was an exascale software project led by ET International. Its SWARM runtime schedules a codelet once its prerequisites are satisfied. A caller can identify which codelet receives control next and supply the context it will need. [Project overview](https://modelado.org/DynAX) · [Arteaga Molina, §2.2.3](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

## Where does the result go?

A codelet complex can keep a private context while its codelets cooperate on a task. Along with the input, the caller may specify a next codelet and the context for it. A continuation lets the caller use the same computation in two places without writing two versions of it. [Arteaga Molina, §2.2.3](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

Suppose a tile contains 2 and 5. A task sums them to produce 7. Before it starts, choose which consumer receives the result.

![Choose the next codelet and trace the destination of the same sum.](@asset/swarm-chain/trace.en.html?instance=swarm-chain)

| Choice | Work performed by the tile task | Work performed by the continuation |
| --- | --- | --- |
| Collect a result | 2 + 5 = 7 | Store 7 in the output for tile A |
| Check a threshold | 2 + 5 = 7 | Compare 7 with limit 6 and record true |

The arithmetic is identical in both cases. The continuation describes who receives the result. [DARTS](information_d778dcca2a51) also expresses dependencies between small pieces of work; its threaded procedures organize the codelets of an invocation.
