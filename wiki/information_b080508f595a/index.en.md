---
kb_id: information_b080508f595a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 5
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
  related: ["information_15c41029b68a", "information_f570fed075a0"]
  derived_from: []
  supersedes: []
---

# Synchronous Dataflow (SDF)

**Synchronous dataflow** (SDF) represents repeated processing of input streams as a graph. A node, or *actor*, can implement one addition or a whole filter. Each execution of an actor is called a **firing**. The number of tokens it takes from each input port and delivers to each output port per firing is known in advance. Before seeing the sample values, a compiler can therefore work out firing counts, look for an execution order and size the channels for that order. Lee and Messerschmitt developed this approach for multirate digital signal processing. A token might carry one sample or a whole frame. [Lee and Messerschmitt, *Synchronous Data Flow*](https://ptolemy.berkeley.edu/publications/papers/87/synchdataflow/)

## What does one firing do?

An edge is a first-in, first-out channel (FIFO). An actor becomes eligible when **every** input has the number of tokens required for its firing. The firing consumes those tokens from the heads of its input queues and appends the specified number of tokens to each output. The actor can maintain state, and the calculation determines its output values. A port rate is measured in tokens per firing. Computing samples per second additionally requires the input speed, execution times and available hardware. [Lee and Messerschmitt, model and delays](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=4)

Consider a sample-rate converter. An upsampler U reads one x and emits x followed by zero. A filter F reads one value, adds its previous input (initially zero) and emits one result. A downsampler D reads three tokens and emits the first. For inputs 8, 4, 6, U emits `8,0,4,0,6,0`, F emits `8,8,4,4,6,6`, and D emits `8,4`. The values depend on the signal. To process any three inputs this way U, F and D fire 3, 6 and 2 times respectively. The two-tap sum keeps the arithmetic visible. A practical converter selects a filter for its passband and stopband requirements.

## Deriving the repetition vector

On a directed edge from P to C, let P write m tokens and C read n tokens per firing. To restore the starting queue length after a **period**, the firing counts must satisfy `m × qP = n × qC`. The **repetition vector** q collects these counts for all actors. Solve one equation per channel for positive integer counts, then divide out the common factor to obtain the smallest counts for a connected graph. Equivalently, form a topology matrix Γ with one row per channel, one column per actor, positive production and negative consumption. The balance equation is `Γq = 0`. At the end of a period the occupancies repeat, although the samples in the queues and the filter's state can change. [Lee and Messerschmitt, balance and scheduling](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=5)

The converter gives `2qU = qF` and `qF = 3qD`, with smallest positive solution (3,6,2). For a counterexample, connect P to C by two channels. At each firing P writes one token to the first channel and two to the second. C takes one from each. The two edges require `qP=qC` and `2qP=qC`, so no positive repetition vector exists. Extra storage can absorb a backlog for a while, but cannot restore both original queue lengths over a period.

## From firing counts to an order and a storage bound

Consider a single edge. P writes two tokens per firing and C takes three. The source always has data, the sink always accepts output, and the FIFO starts empty. Start with (3,2) firings left to schedule. At each step choose an actor with remaining firings and sufficient input, then update the token counts. Completing every firing and restoring the starting occupancy yields a repeatable sequential schedule. The table labels tokens in production order and assumes each firing completes before the next starts.

| Action | FIFO, head first | Occupancy |
| --- | --- | --- |
| Start | Empty | 0 |
| P | 1, 2 | 2 |
| P | 1, 2, 3, 4 | 4 |
| C | 4 | 1 |
| P | 4, 5, 6 | 3 |
| C | Empty | 0 |

![Step through the FIFO contents at each firing and compare the peak for two admissible orders.](@asset/sdf-two-three/steps.en.html?instance=sdf-two-three)

The order `P P C P C` reaches four tokens and `P P P C C` reaches six. These peaks give the respective storage requirements when the implementation must append a complete batch at once. With three slots, the first P leaves just one slot free, too little for the next two outputs. C cannot yet read three. This stall comes from the chosen capacity. [Lee and Messerschmitt, enabling conditions and sequential schedules](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=6)

In the experiment, set production to 4 and consumption to 6 and apply the settings. The minimum counts are still (3,2). With eight slots, run `P P C P C` to see occupancies 4,8,2,6,0. Start again with seven slots and check the two different reasons the buttons report after the first write.

![Change the port rates and capacity. Inspect the repetition vector, actual firing counts and peak occupancy.](@asset/sdf-two-three/lab.en.html?instance=sdf-two-three-lab)

## Initial tokens, feedback and deadlock

In a two-actor ring, A and B each consume one token from the other actor and return one token. The vector (1,1) balances both edges. With both queues empty, neither actor can fire first. Put an initial value of 5 on B→A, and let both actors add 1. A now produces 6 and B returns 7. One token is again available on the original channel, so the next period can start with 7. A delay of d samples on an arc denotes d tokens available before its producer first fires. To compute numerical results, the model must also supply their initial values. [Lee and Messerschmitt, delays and deadlock examples](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=7)

## Compilation, hardware mapping and limits

Ptolemy II's SDF scheduler computes the firing order at initialization and a dispatcher calls the actors in that order. A single processor can execute a whole graph. A parallel implementation must also allocate processors, arrange communication across processor boundaries and provide storage for firings in flight. A repetition vector gives relative counts. Computing a pipeline clock period or guaranteeing a real-time deadline requires further timing information. [Ptolemy II SDF domain](https://ptolemy.berkeley.edu/ptolemyII/ptII10.0/ptII10.0.1/ptolemy/domains/sdf/doc/main.htm) · [Lee and Messerschmitt, multiprocessor scheduling](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/)

A [general Kahn process](../information_f570fed075a0/index.en.md) can read a count n, then take n items from another port. A firing that sometimes forwards a token and sometimes discards it has a data-dependent output count. One can use a dynamic-rate model or always send a token carrying a validity flag for the downstream actor. The latter changes what the channel carries. In a [static dataflow machine](../information_15c41029b68a/index.en.md), a single-slot implementation and acknowledgments constrain when a producer can write again. Mapping an SDF specification to such a machine still requires enough physical storage for each queue.
