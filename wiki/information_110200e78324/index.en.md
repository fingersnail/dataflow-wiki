---
kb_id: information_110200e78324
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:24:10Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:24:10Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://link.springer.com/book/10.1007/978-1-4615-3988-9
  related: ["information_0efec724a735"]
  derived_from: []
  supersedes: []
---

# Dataflow Graph Balancing and Buffer Allocation

When one input forks onto paths of different lengths, the earlier result needs storage until its partner arrives. Balancing can insert value-preserving delay stages into the short path so both results have the same path latency. Buffer allocation asks where slots are needed and whether the available execution resources can sustain the intended rate. Gao and Dennis discuss FIFOs built from identity actors and the constraints imposed by registers and functional units in *Dataflow Model of Computation*, manuscript §§1.5.2–1.5.3. [Gao’s code mapping monograph](https://link.springer.com/book/10.1007/978-1-4615-3988-9)

## How far apart are the results from one input?

Start a, b and c at times 0, 1 and 2. The short path has one one-cycle operator. The long path has three in series. Assume each stage accepts an input every cycle, the sink always accepts output, and a join pairs results in FIFO order. Taking the long path as the reference, the extra short-path delay d satisfies `1+d=3`: two pass-through stages. After balancing, both a results arrive at time 3, followed by b at 4 and c at 5. This teaching pipeline permits simultaneous boundary reads and writes. Its timing assumptions differ from the manuscript’s cycle-boundary single-slot static machine.

![Step through both paths and the FIFO at the join. Note the simultaneous arrival and departure at time 3.](@asset/balance-buffer-join/steps.en.html?instance=balance-buffer-join)

| Boundary | Fast arrival | Slow arrival | Joined pair | Fast queue |
| --- | --- | --- | --- | --- |
| Boundary 1 | a | — | — | a |
| Boundary 2 | b | — | — | a,b |
| Boundary 3 | c | a | a | b,c |
| Boundary 4 | — | b | b | c |
| Boundary 5 | — | c | c | ∅ |

The last column shows the FIFO **without extra delay stages**, after all arrivals and departures at that boundary. At time 3, a leaves the head as c enters the freed space, so the peak is two items. An interface that refuses a write based on its initial full state and waits until the next cycle to reuse the slot would not sustain this issue rate with two slots and this order. Inserting two one-cycle delay stages moves the waiting into the stages. The two values in flight still need storage.

## Will a balanced graph necessarily start every cycle?

If all four operators occupy the same kind of functional unit for a full cycle, each group requires four unit-cycles. A machine with only one such unit has an average initiation interval of at least four cycles even after balancing. Conversely, with enough functional units but only one fast-side storage slot, a and b cannot both be retained at boundary 2. The source must stall or the schedule must change. Resource bounds and occupancy traces test distinct requirements for sustaining throughput. [Reading initiation intervals from a schedule](../information_0efec724a735/index.en.md)
