---
kb_id: information_329704cadfc5
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:21:18Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:19:06Z'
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

A neuromorphic compiler translates a network into a graph that a particular chip can execute. Nodes can denote dot products, activations, state updates or synapses. An edge must specify what it carries and when that value is valid. An artificial neural network (ANN) edge can carry a numerical activation for one inference. A spiking neural network (SNN) edge can carry a firing event at a particular step. Identical connections can therefore require different receiver operations. [Zhang et al., system hierarchy](https://www.nature.com/articles/s41586-020-2782-y)

## Node splitting under a fan-in limit

Suppose each core can accept only a fixed number of inputs. First choose which inputs fit together. Then check that the values crossing between cores are sufficient to recover the original computation. A negative partial sum makes that check visible in the example below.

The rectified linear unit ReLU(x)=max(0,x) maps a negative input to zero. Take a=1, b=3 and c=2. The original node weights its three inputs by +2, −1 and +1, sums them and applies ReLU at the end. Our teaching chip accepts at most two inputs per weighted node. The compiler places u=2a−b on core P. Core Q receives the signed value u from P and the local input c. Sending −1 gives Q the original output of 1. Applying ReLU on P as well sends 0 and changes the output to 2. [Zhang et al., Fig. 3b and Methods, “Toolchain”](https://www.nature.com/articles/s41586-020-2782-y)

![Trace the original three input edges into the two mapped nodes. With the same inputs, compare the inter-core value and output when P also applies ReLU.](@asset/neural-graph-placement/steps.en.html?instance=neural-graph-placement)

[Key states (standalone page)](index.en.html)

| Path | Inputs and computation | Inter-core edge | Output |
| --- | --- | --- | --- |
| Original three-input node | a×2, b×(−1), c×1 → one node | Unmapped | ReLU(2−3+2)=1 |
| Place on two cores | (a,b) → P: u=2a−b | P.u → Q | (u,c) → Q: ReLU(u+c) |
| Route the signed sum | P: 2×1−3=−1 | P.u → Q: −1 | ReLU(−1+2)=1 |
| Counterexample: clamp on P | P: ReLU(−1)=0 | P.u → Q: 0 | ReLU(0+2)=2 |

## State and firing events across time steps

In a leaky integrate-and-fire (LIF) neuron, the state carried into the next step is a membrane potential. The output edge carries a firing event. In a discrete teaching model, start at 0, retain half the previous potential per step, add 0.8 per input spike, use a threshold of 1 and reset to 0 on firing. One spike in step one brings the potential to 0.8. The neuron saves 0.8 for step two and emits no event. Another spike in step two gives 0.5×0.8+0.8=1.2. The neuron emits one event, then carries the reset potential of 0 into step three. Checking the compiled graph requires comparing both the potential and the output events at each step. [LIF integration, firing and reset](https://neuronaldynamics.epfl.ch/online/Ch1.S3.html)

Quantization or an approximate activation can also introduce compilation error. Compare layer outputs before and after mapping on the same inputs, then assess the effect on task accuracy with representative samples.

## From operator dependencies to executable routes

The front end represents operators and tensor dependencies as a graph. Partitioning accounts for fan-in, weight capacity and supported neuron types. Placement assigns each suboperator a core. Routing connects each producer port to a consumer port. Computing a partial sum on P solves the fan-in constraint. The edge must also encode its sign and range, and Q needs both u and c from the same inference. Replicating computation can save a transfer at the expense of weight storage and arithmetic. The available budgets depend on the target. [Zhang et al., Fig. 3 and Methods](https://www.nature.com/articles/s41586-020-2782-y)

### Saturation and errors in event timing

Suppose the intermediate link carries only integers from −2 to 1. With a=1 and b=6 the exact u is −4, but the link transmits −2. With c=3 the reference returns 0 and the receiver returns 1. With c=0 both outputs are zero, so an endpoint comparison misses the saturation. A spiking model also needs a time-resolved comparison. Separate the two input spikes above by an empty step. The pre-reset potentials become 0.8, 0.4 and 1.0. The firing time moves from step two to step three. Even with the same event count a downstream operator sees a different arrival time.

### Change the inputs and compare three inter-core representations

Fix a=1. Vary b and c, then have P transmit signed u, clamp it at zero, or saturate it to the signed range [−2,1]. Inspect the first changed edge and the final output.

![Change the inputs and compare three inter-core representations](@asset/neural-graph-placement/lab.en.html?instance=experiment)

| b,c | P→Q | u → transmitted | Reference → output |
| --- | --- | --- | --- |
| 3,2 | Signed | −1 → −1 | 1 → 1 |
| 3,2 | ReLU | −1 → 0 | 1 → 2 |
| 6,3 | Saturate | −4 → −2 | 0 → 1 |
| 6,0 | Saturate | −4 → −2 | 0 → 0 |
