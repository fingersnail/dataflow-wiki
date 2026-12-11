---
kb_id: information_329704cadfc5
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:21:18Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T17:52:49Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.nature.com/articles/s41586-020-2782-y
    - https://neuronaldynamics.epfl.ch/online/Ch1.S3.html
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Graph representation and compilation for neuromorphic computing

A neuromorphic network can mix a numerical result with a neuron that remembers its previous step. A compiler has to preserve both the value and its time of use. Consider one input triple per step. A three-input operator produces y=ReLU(2a−b+c), where ReLU(x)=max(0,x). A downstream neuron uses y to update a stored potential and may send a spike. This small network lets us check a translation from the user graph all the way to receiver ports.

## From a programming operator to target primitives

In Zhang and colleagues’ toolchain, the programming operator graph (POG) describes the computation. Transformation into an execution primitive graph (EPG) adjusts operator granularity and matches operations to target templates. The EPG groups primitives into basic blocks. Edges between blocks describe control transfers. Within a block, edges connect each producer to the primitives that need its data. The P/Q example follows one such block. [Zhang et al., Fig. 2b](https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/9/2055/files/2020/10/s41586-020-2782-y.pdf#page=4)

A missing operation may need decomposition or an approximation with an explicitly checked error. The resulting graph describes executable operations and dependencies. Partitioning, scheduling and assignment to physical components follow. [Zhang et al., Fig. 3b–c and Methods, Toolchain](https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/9/2055/files/2020/10/s41586-020-2782-y.pdf#page=5)

Our teaching target accepts two inputs per weighted sum. Expand the three-input POG node into u=2a−b and y=ReLU(u+c). The split produces a signed intermediate edge. No core has yet been chosen. If both primitives fit on the same core they still depend on u, but the local schedule can retain u in local storage.

The mapper receives these primitives and their connections: a signed u input for the second sum, y from ReLU for the stateful neuron, and a stored potential available at the next step. The assignment to P and Q below is one possible placement of that graph.

![Follow the three-input operator to its signed intermediate, then from P’s transmit port to Q’s receive port.](@asset/neural-graph-placement/operator-to-ports.en.svg)

## Place the sum, schedule its consumer and check the link

Place the first primitive on P and the second on Q. P waits for a and b of the same step, sends u on its output port, and Q holds the received value until c for that step is present. Q can then add and apply ReLU. These ports, the two-input limit and the example encoding are teaching choices. Figure 3c of the toolchain separates such physical decisions from the transformation of Fig. 3b. [Zhang et al., Fig. 3](https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/9/2055/files/2020/10/s41586-020-2782-y.pdf#page=5)

![Trace the original three input edges into the two mapped nodes. With the same inputs, compare the inter-core value and output when P also applies ReLU.](@asset/neural-graph-placement/steps.en.html?instance=neural-graph-placement)

With (a,b,c)=(1,3,2), P must send −1. Q produces ReLU(−1+2)=1. Inserting an extra ReLU before the link changes its payload to 0, and Q produces 2. The first discrepancy is at the producer-side clamp. A successful route alone does not establish computational equivalence.

## Check the state edge and the event edge at every step

Connect Q to a discrete leaky integrate-and-fire (LIF) primitive. A membrane potential is the state retained between steps; a spike is an event delivered to a receiver. For this model, start at zero, compute V*=0.5V+0.8y, emit once if V*≥1 and save zero on firing. Otherwise save V* and emit nothing. Keep the saved value on the LIF state edge and route emitted events to the next neuron. [Gerstner et al., integration, threshold and reset](https://neuronaldynamics.epfl.ch/online/Ch1.S3.html)

![Follow the state edge into the next step and the event edge out of the neuron.](@asset/neural-graph-placement/state-and-event.en.svg)

Apply (1,3,2) in two successive steps. The correct mapped network supplies y=1 twice. Step one saves 0.8 and sends no event. Step two reaches 1.2, sends one event and saves 0. The prematurely clamped network instead supplies y=2 and fires already at step one. 

Insert a sample with y=0 between the two samples with y=1. The LIF neuron processes all three. The middle sample adds zero input while the saved voltage decays from 0.8 to 0.4.

| Sample | y | Before threshold test (V*) | Saved V | Spikes received by R |
| --- | --- | --- | --- | --- |
| t₁ | 1 | 0.5×0 + 0.8×1 = 0.8 | 0.8 | 0 |
| t₂ | 0 | 0.5×0.8 + 0.8×0 = 0.4 | 0.4 | 0 |
| t₃ | 1 | 0.5×0.4 + 0.8×1 = 1 | 0 | 1 |

R receives its only spike on the third sample. In the two-slot encoding experiment below, y=— after the first silent slot means that Q is still waiting for the window to close. There is no sample value for the LIF neuron to process yet.

## Find the first changed edge even when the output matches

Set a=1 and b=6, so the true u is −4. Saturating the link to [−2,1] first changes u to −2 at encoding. With c=3 the outputs are 0 and 1. With c=0 both outputs are 0. Compare P’s result, the received payload and Q’s output on the same sample. A count-coded alternative accumulates nonnegative events for two slots; even a zero count is known only when its window closes.

![Change the inputs and compare four inter-core encodings](@asset/neural-graph-placement/lab.en.html?instance=experiment)

| Link encoding (a=1, b=6) | P output | Q input | c | Reference y | Mapped y |
|---|---:|---:|---:|---:|---:|
| Signed | −4 | −4 | 3 | 0 | 0 |
| Saturated | −4 | −2 | 3 | 0 | 1 |
| Saturated | −4 | −2 | 0 | 0 | 0 |

For (1,3,2), P computes −1. The event encoder discards its sign at transmission. Both slots below encode **one** sample. The LIF steps t₁ and t₂ above each process a separate sample.

| One sample (1,3,2) | Count | Delivered e | Event y | Signed y |
| --- | --- | --- | --- | --- |
| First slot silent | 0 | — | — | 1 |
| Second slot silent, window closed | 0 | 0 | 2 | 1 |
