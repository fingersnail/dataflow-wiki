---
kb_id: information_21ee02b49ada
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:19:10Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:19:10Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Petri Nets and Dataflow Graphs

Both kinds of graph can answer “Can this step run now?” In an ordinary place/transition Petri net, circles denote **places** holding tokens and bars denote **transitions** that may fire. The token counts across the places form the **marking**. A dataflow graph routes operands to operation nodes, and its tokens can also carry the values to be added or subtracted. [Murata, *Petri Nets: Properties, Analysis and Applications*, §II](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=2)

## Where are the tokens when a transition becomes enabled?

Transition t has incoming arcs from p and q and an outgoing arc to r. All arc weights are 1, and places have unbounded capacity. Enabling t requires at least one token in each input place. An input arc of weight 2 would require at least two tokens at that place. Pause at enabling. Only firing removes the input tokens and adds output tokens according to the arc weights. The environment supplies the new input markings shown below. [Murata, §II-A, transition rule](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=3)

![Mark q, then fire t. Refill the inputs and check the count at r after the second firing.](@asset/place-transition-firing/steps.en.html?instance=place-transition-firing)

| Marking | p | q | r |
| --- | --- | --- | --- |
| Only p is marked | 1 | 0 | 0 |
| q receives a token | 1 | 1 | 0 |
| Fire once | 0 | 0 | 1 |
| Refill both inputs | 1 | 1 | 1 |
| Fire again | 0 | 0 | 2 |

## How could the net enforce one available output slot?

Map an adder’s two input locations and one output location to places, with t standing for one addition. The first three frames then track where values are present. In the ordinary net, refilling p and q lets t fire again and increase r’s count from 1 to 2. The single-slot output arc in the Dennis–Misunas elementary model would already be full. [Output arc condition in the elementary model](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

To enforce capacity one for r, add a place f representing free space. Initially r is empty and f holds one token. Make f an input to t so that producing a result spends that free slot. A downstream consumer transition takes one token from r and returns one to f. This preserves `r + f = 1`. At the fourth frame t would wait for f despite having tokens at p and q. Even with this capacity constraint, ordinary uncoloured token counts cannot distinguish inputs 2 and 3 from inputs 7 and 9. Computing the actual sum requires value and operation semantics as well. [How a dataflow adder consumes values and emits a sum](../information_8f7096e24c31/index.en.md)
