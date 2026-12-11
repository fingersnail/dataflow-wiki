---
kb_id: information_110200e78324
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:24:10Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:22:39Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://link.springer.com/chapter/10.1007/978-1-4615-3988-9_3
    - https://link.springer.com/book/10.1007/978-1-4615-3988-9
  related: ["information_0efec724a735"]
  derived_from: []
  supersedes: []
---

# Dataflow Graph Balancing and Buffer Allocation

When one input forks onto paths with different latencies, the earlier result must wait for its partner at the join. A graph can be balanced by inserting an **identity stage** on the shorter path: it accepts one item and forwards that same item unchanged after a delay. Buffer allocation asks how much storage the items in flight need and where to put it. [Gao, “Algorithmic Aspects of Pipeline Balancing,” chapter 3 abstract](https://link.springer.com/chapter/10.1007/978-1-4615-3988-9_3)

## Path-latency equations and alignment

In an acyclic region, summing stage delays from fork to join gives the arrival time on each path. For common input starts, inserted stages must account for the latency difference to align arrivals. This aligns corresponding groups. Feedback edges additionally carry initial values and cross-iteration dependences, so a forward-path alignment calculation alone does not establish a correct loop transformation. [Gao, chapter 3](https://link.springer.com/chapter/10.1007/978-1-4615-3988-9_3)

## Over-balancing and peak queue occupancy

Try inserting more stages than the latency difference. A matching pair leaves on arrival; the peak counts unmatched items after each boundary, excluding storage inside delay stages. Inserting two stages can eliminate a join queue while still requiring stage storage. Excess delay makes the original long path arrive first and shifts the queue to that side. Increasing the initiation interval can also reduce occupancy at the cost of fewer input groups per unit time.

![Vary path skew and measure waiting storage](@asset/balance-buffer-join/lab.en.html?instance=balance-buffer-join-lab)

A three-cycle long path and a one-cycle short path starting one group per cycle peak at two waiting items. Two extra stages reduce that peak to zero. With four extra stages, group 1 arrives first on the long side at time 3 and that side peaks at two.

## How far apart are the results from one input?

Start groups a, b and c at boundaries 0, 1 and 2. The short path has one one-cycle operator. The long path has three such operators in series. Each can accept one item per cycle, and the sink is always ready. In the first design, short-path results wait at the join in a **first-in, first-out (FIFO) queue**. When the long-path partner arrives, the join takes the head. A dequeue and an enqueue may share a clock boundary.

In the balanced design the short path needs two more cycles, since `1 + d = 3`. Its operator feeds two one-cycle identity stages in series. At each boundary, an item can leave a stage as its successor enters. The figure shows stage contents **after** those transfers. The arrow out of stage 2 shows the item that just left. All times and queue sizes below follow from these teaching assumptions.

![At each boundary compare the unbalanced short-path FIFO immediately before the join with stages 1 and 2 of the balanced short path. Follow a from stage 2 to the join.](@asset/balance-buffer-join/steps.en.html?instance=balance-buffer-join)

**Unbalanced path.** Arrivals and the match occur at the indicated boundary. The last column is the FIFO after those transfers.

| Boundary | Fast arrival | Slow arrival | Joined pair | Fast queue |
| --- | --- | --- | --- | --- |
| Boundary 1 | a | — | — | a |
| Boundary 2 | b | — | — | a,b |
| Boundary 3 | c | a | a | b,c |
| Boundary 4 | — | b | b | c |
| Boundary 5 | — | c | c | ∅ |

**Balanced path.** Read stages 1 and 2 after each transfer. The last two columns show what reached the join at that boundary.

| Boundary | Stage 1 | Stage 2 | From stage 2 | From long path |
| --- | --- | --- | --- | --- |
| 1 | a | — | — | — |
| 2 | b | a | — | — |
| 3 | c | b | a | a |
| 4 | — | c | b | b |
| 5 | — | — | c | c |

Follow a. Without extra stages it reaches the FIFO at boundary 1. It stays at the head until boundary 3, when it leaves as c enters. The queue peaks at two items. In the balanced design, a occupies stage 1 after boundary 1, stage 2 after boundary 2, and meets long-path a at boundary 3. At that instant stage 1 holds c and stage 2 holds b. The join delivers the same sequence of pairs in both designs. The two items in flight occupy different storage. If a full FIFO cannot accept a replacement on the dequeue boundary, the two-slot queue requires a stall or a different schedule.

## Will a balanced graph necessarily start every cycle?

If all four operators occupy the same kind of functional unit for a full cycle, each group requires four unit-cycles. A machine with only one such unit has an average initiation interval of at least four cycles even after balancing. Conversely, with enough functional units but only one fast-side storage slot, a and b cannot both be retained at boundary 2. The source must stall or the schedule must change. Resource bounds and occupancy traces test distinct requirements for sustaining throughput. [Reading initiation intervals from a schedule](../information_0efec724a735/index.en.md)
