---
kb_id: information_21ee02b49ada
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:19:10Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T11:16:59Z'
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

Both kinds of graph can answer “Can this step run now?” In an ordinary place/transition Petri net, circles denote **places** holding tokens and bars denote **transitions** that may fire. The token counts across the places form the **marking**. In this ordinary net the arc weights are all 1. Capacity is a separate choice: the first example allows a place to hold any number of tokens. A dataflow graph routes operands to operation nodes, and its tokens can also carry the values to be added or subtracted. [Murata, *Petri Nets: Properties, Analysis and Applications*, §II](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=2)

## Where are the tokens when a transition becomes enabled?

Arcs run from p and q into transition t, then from t to r. As soon as p and q each have a token, t is enabled. At that point both tokens are still in place. Firing t removes one from each input and adds one at r. The environment supplies fresh input tokens for the next firing. [Murata, §II, p. 543, transition rule](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=3)

In a general weighted place/transition net, change only the weight on p→t to 2. Enabling now requires at least two tokens at p and one at q. From the marking `(p,q,r) = (2,1,0)`, firing once takes two from p and one from q. The output arc t→r still has weight 1, so r gains one and the new marking is `(0,0,1)`. The figure below uses unit weights throughout.

![Refill p and q, then compare firing t with unbounded r against releasing the single slot through consumer c.](@asset/place-transition-firing/steps.en.html?instance=place-transition-firing)

| Marking | p | q | r |
| --- | --- | --- | --- |
| Only p is marked | 1 | 0 | 0 |
| q receives a token | 1 | 1 | 0 |
| Fire once | 0 | 0 | 1 |
| Refill both inputs | 1 | 1 | 1 |
| Fire again | 0 | 0 | 2 |

## How could the net enforce one available output slot?

Map an adder’s two input locations and one output location to places, with t standing for one addition. The first three frames then track where values are present. On the unbounded branch, refilling p and q lets t fire again and increase r’s count from 1 to 2. The single-slot output arc in the Dennis–Misunas elementary model would already be full. [Output arc condition in the elementary model](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

Follow the single-slot branch from **Refill both inputs**. A complementary place f represents the free slot. Initially r is empty and f holds one token. Each firing of t spends the free token via f→t and fills the slot via t→r. Consumer c takes the result and restores the free token via r→c→f. At every step `r + f = 1`. [Murata, §II, p. 543, complementary places](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=3)

| Single-slot branch | p | q | r | f | r + f |
| --- | --- | --- | --- | --- | --- |
| Both inputs refilled, t disabled | 1 | 1 | 1 | 0 | 1 |
| c fires, t enabled and waiting | 1 | 1 | 0 | 1 | 1 |
| t fires and fills the slot | 0 | 0 | 1 | 0 | 1 |

The middle row distinguishes having permission to produce from actually consuming the two inputs. Token counts tell us that two operands are present. To distinguish 2 and 3 from 7 and 9, the graph also needs the values carried by those operands and the operation that uses them. [How a dataflow adder consumes values and emits a sum](../information_8f7096e24c31/index.en.md)
