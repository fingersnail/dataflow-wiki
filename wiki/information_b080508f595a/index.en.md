---
kb_id: information_b080508f595a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:14:25Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:19:32Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://ptolemy.berkeley.edu/publications/papers/87/synchdataflow/
    - https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/
    - https://ptolemy.berkeley.edu/ptolemyII/ptII10.0/ptII10.0.1/ptolemy/domains/sdf/doc/main.htm
  related: ["information_15c41029b68a"]
  derived_from: []
  supersedes: []
---

# Synchronous Dataflow (SDF)

Synchronous dataflow assigns each input or output port a known number of tokens consumed or produced per firing. A compiler can use these rates to calculate how often each actor must run in a period, then find a repeatable firing order. The predictable quantities allow actors to run at different rates. [Lee and Messerschmitt, *Synchronous Data Flow*](https://ptolemy.berkeley.edu/publications/papers/87/synchdataflow/)

## Port rates and repetition vectors

A fixed rate is a contract for each firing. For one edge from P to C, let m and n be production and consumption. Every repeating period satisfies m·qP=n·qC. Dividing by g, their greatest common divisor, gives the smallest positive counts (n/g,m/g). In a network each actor must satisfy the equations on all adjacent channels simultaneously. Contradictory ratios rule out a positive period that restores all occupancies. [Lee and Messerschmitt, static scheduling](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/)

## Initial tokens, cycles and admissible orders

In a two-actor ring, suppose each firing consumes one token from its predecessor and emits one to its successor. The repetition vector is (1,1). Two initially empty edges admit no first firing. Place a token on one edge and its receiver can move first; a round trip restores the initial marking. The open-chain experiment below can stall for lack of space even without a cyclic dependence. Its controls distinguish insufficient input from insufficient room. [Original paper, Fig. 7](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=7)

![From rate equations to an executable period](@asset/sdf-two-three/lab.en.html?instance=sdf-two-three-lab)

Set production to 4 and consumption to 6. The minimum counts remain (3,2). At capacity 8, P P C P C gives occupancies 4,8,2,6,0. At capacity 7 the first four tokens leave too few tokens to read six and too little space to write four.

## Why run one actor three times and the other twice?

Producer P appends two tokens to a first-in, first-out (FIFO) channel per firing. Consumer C removes three from the head per firing. A **repetition vector** counts firings of each actor over a period. If P fires `p` times and C fires `c` times, restoring the initial occupancy requires `2p = 3c`. The least positive common multiple of 2 and 3 is 6, giving the smallest positive integer solution `(p,c) = (3,2)`. Balance counts tokens over the period. Each individual read must still find enough tokens when it starts. [Lee and Messerschmitt, *Static Scheduling of Synchronous Data Flow Programs for Digital Signal Processing*](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/)

## Which order can start with an empty queue?

Assume P always has source data, C can always deliver its output, and one firing completes before the next starts. Label P’s tokens 1 to 6 in production order. In the schedule `P P C P C`, the first P produces only two tokens. A second P must run before C can take its first batch. Predict which token remains after that read.

![Step through the P and C firings and read the queue head and peak occupancy.](@asset/sdf-two-three/steps.en.html?instance=sdf-two-three)

| Action | Head to tail | Tokens stored |
| --- | --- | --- |
| Start | ∅ | 0 |
| First P | 1, 2 | 2 |
| Second P | 1, 2, 3, 4 | 4 |
| First C | 4 | 1 |
| Third P | 4, 5, 6 | 3 |
| Second C | ∅ | 0 |
| 3 slots, after P, retry either actor | 1, 2 | 2 (stalled) |
| 6 slots, after P P | 1, 2, 3, 4 | 4 |
| 6 slots, choose P again | 1, 2, 3, 4, 5, 6 | 6 |
| 6 slots, first C | 4, 5, 6 | 3 |
| 6 slots, second C | ∅ | 0 |

With four slots, `P P C P C` reaches a peak of four tokens. With three slots, the first P leaves two tokens and one free slot. C needs three tokens and P needs two free slots for its atomic write, so retrying either actor leaves the FIFO at [1, 2]. With six slots, both schedules can run. After `P P`, choosing C next keeps the peak at four. Choosing P next fills all six slots, and two firings of C then drain them. Both schedules fire P three times and C twice.

A feedback loop also needs a starting state. In Lee and Messerschmitt’s model, a delay of *d* samples on an arc places *d* initial samples in that FIFO. These samples are available before its producer runs. To check a proposed schedule, examine the tokens at each input before every firing. On a cycle, too few initial samples can leave every remaining actor waiting even when the rates balance. [Delay and initial occupancy, printed p. 27](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=4). [Enabling conditions, printed pp. 29–30](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=6). [Deadlock examples, Fig. 7 on p. 30](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=7).

Ptolemy II uses fixed rates to compute its SDF schedule during initialization. [Ptolemy II SDF domain documentation](https://ptolemy.berkeley.edu/ptolemyII/ptII10.0/ptII10.0.1/ptolemy/domains/sdf/doc/main.htm)

In the classic static dataflow example each arc has a single slot and its producer waits for the previous token to be taken. The SDF rates specify tokens per firing. Checking a particular schedule determines whether the available storage suffices. [A second firing waiting for a single slot](../information_15c41029b68a/index.en.md#static-feedback--blocked)
