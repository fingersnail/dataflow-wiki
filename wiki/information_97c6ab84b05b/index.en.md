---
kb_id: information_97c6ab84b05b
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:22:38.022Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:31:12.059Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Fresh Breeze and funJava

Fresh Breeze represents structured values such as shared arrays as trees of fixed-size memory chunks. Programs refer to filled and frozen chunks by handles. Its language, funJava, is a functional subset of Java suited to compilation into dataflow graphs. Replacing a 5 by a 9 can yield a new array while another reader continues to use the old one. [Dennis and Lim, architecture and memory model](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf)

## Which chunks does one update copy?

Let root O reference leaves L and R. Fill a new leaf R′ with the replacement, then construct a new root N whose children are L and R′. Both left edges identify the same chunk. A real chunk has 128 bytes and a tree can be deeper. This example retains both versions and shows only the affected leaf element.

```text
O → R(5)     N → R′(9)
O → L ← N
```

![Update the right leaf, then drop either array version. Which leaf stays reachable?](@asset/fresh-breeze-chunks/trace.en.html?instance=fresh-breeze-chunks)

| Event | Old root O | New root N | Incoming edges to shared leaf L |
| --- | --- | --- | --- |
| Read original array | L, R | — | 1 |
| Build new array | L, R(5) | L, R′(9) | 2 |
| Drop O first | — | L, R′(9) | 1 |
| Drop N first | L, R(5) | — | 1 |
| Drop the final root | — | — | 0 |

## From a language update to a codelet

Gao and Dennis, *Dataflow Model of Computation*, sections 3.5.2–3.5.4 (pp. 195–199), translates an array update into an operation producing a new value. The compiler converts each method into a graph, divides suitable loop iterations among codelet instances, then generates instructions for each codelet. A codelet can process one array segment and pass the result handle to a join. Readers share frozen objects. A chunk becomes reclaimable once the last reference disappears. The table counts only edges from roots to L and assumes no other readers.

Adjacent streaming tasks can pass the handle of a completed chunk. The receiver keeps the chunk live while processing it, and the producer can prepare the next one. References determine which versions are readable. Task dependencies determine when the next computation can start. [Dennis and Lim, task and storage design](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf)
