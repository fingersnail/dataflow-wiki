---
kb_id: information_329704cadfc5
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:21:18Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:21:18Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.nature.com/articles/s41586-020-2782-y
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Graph representation and compilation for neuromorphic computing

A neuromorphic compiler translates a network into a graph that a particular chip can execute. Nodes can denote dot products, activations, state updates or synapses. An edge must specify what it carries and when that value is valid. An artificial neural network (ANN) edge can carry a numerical activation for one inference. A spiking neural network (SNN) edge can carry a firing event at a particular step. Identical connections can therefore require different receiver operations. [Zhang et al., system hierarchy](https://www.nature.com/articles/s41586-020-2782-y)

Gao and Dennis use operator graphs with parameter updates, conditionals and synapse operators in *Dataflow Model of Computation*, §6.3.2, Figs. 6.26–6.27. Section 6.3.4 and Fig. 6.30 describe splitting a network into virtual cores that meet hardware constraints, reconnecting them according to the original graph, then placing them on physical cores and configuring routes and parameters. Decomposing arithmetic, realizing communication and checking precision are distinct checks.

Suppose a teaching chip allows at most two inputs per weighted node. To compute y=ReLU(2a−b+c), form u=2a−b and v=c, then compute ReLU(u+v). With a=1, b=3 and c=2, u is −1 and y is 1. Clamping u early would incorrectly produce 2. The transport format must preserve the signed intermediate.

![Split a three-input node and follow the signed partial sum to the final activation.](@asset/neural-graph-placement/steps.en.html?instance=neural-graph-placement)

[Key states (standalone page)](index.en.html)

| Step | Core P | Core Q | Inter-core edge |
| --- | --- | --- | --- |
| Logical graph | 2a−b | ReLU(u+c) | u |
| Place | 2·1−3 = −1 | c = 2 | P → Q |
| Route and check | −1 | ReLU(−1+2)=1 | u = −1 |

For an SNN, each input might indicate whether a spike occurred in a time step. A synapse contributes its weight on an event, while the neuron retains membrane potential, applies decay and emits on threshold. The compiler must represent state across steps and preserve delays. A single ANN output cannot test an SNN trajectory. Quantization or approximating an activation also calls for layer-output or task-accuracy checks on representative data. Table 6.6 reports compilation accuracy for particular networks.
