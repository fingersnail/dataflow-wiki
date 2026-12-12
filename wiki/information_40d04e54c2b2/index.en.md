---
kb_id: information_40d04e54c2b2
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:33:31Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:33:31Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_02aa54680063","information_688c231f2929","information_a172410ea8a2","information_8538a6c31149","information_2862064a06ea"]
  derived_from: []
  supersedes: []
---

# Assignment Flow

An assignment flow determines which core computes a segment of work. Routing a consecutive run of tiles to a core assigns that core responsibility for the computation. The source addresses still describe where the inputs reside.

## Change the executor while keeping storage fixed

In Y = XW, split X by row and share W across rows. Let the compiler designate X as the assignment flow and W as the [placement flow](../information_02aa54680063/index.en.md). Reduce a row to the scalar 3 and W to 2. Both start on core 0.

![Follow the input on the solid path and the blue weight. Change X and locate the core writing the product.](@asset/assignment-flow/trace.en.html?instance=assignment-flow)

Core 0 can compute 6 locally. If core 1 gets the assignment, it can fetch both operands remotely and compute the same 6. Keeping the original values on core 0 creates no obligation to compute there. Changing X to 5 gives 10 in either case, with different traffic.

## Mapping units and firing units

A [tile flow](../information_688c231f2929/index.en.md) can be divided into segments as production progresses. Individual tiles contribute to [readiness](../information_8538a6c31149/index.en.md) upon arrival. Missing weights, insufficient output space or a busy array can still delay assigned work.

If two cores hold different output columns of W, both may need the same row of X. If each holds a complete replica, one normally suffices. [Inter-core scheduling](../information_2862064a06ea/index.en.md) must distinguish sharding from replication.

## Relation to task placement

[TaskStream, §3.1](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf) also separates binding from execution. The unit here is a run of input tiles for one particular use. A second consumer can receive an independent assignment.
