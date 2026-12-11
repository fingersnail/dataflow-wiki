---
kb_id: information_483597ea2254
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:22:03Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T11:42:42Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://github.com/CRAFT-THU/BSim
    - https://github.com/CRAFT-THU/BSim/blob/44e8875092a4c78437aa15d98c1bf44958249b21/bsim/code_gen/static.compute.cu
    - https://github.com/CRAFT-THU/BSim/blob/44e8875092a4c78437aa15d98c1bf44958249b21/bsim/code_gen/lif_curr_exp.compute.cu
    - https://craft.cs.tsinghua.edu.cn/zh/publication/high-performance-simulation-of-spiking-neural-network-on-gpgpus/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# BSim and spiking-network simulation on GPUs

BSim decomposes spiking neural network (SNN) simulation into batches of neuron and synapse work for graphics processing units (GPUs). A synaptic delivery requires a source spike. A target with no new input can still need a time-dependent state update. A projection is a set of synaptic connections from one population to another. Combining compatible work across populations or projections can fill parallel execution units. Traversing fan-out only for active sources avoids redundant deliveries. [Authors’ paper summary](https://craft.cs.tsinghua.edu.cn/zh/publication/high-performance-simulation-of-spiking-neural-network-on-gpgpus/) · [BSim implementation](https://github.com/CRAFT-THU/BSim)

## Trace a due synaptic event

Suppose source s fires at step t and its synaptic delay to q is one step. For a hand calculation, set q’s normalized pre-integration potential to 0.6, omit leak this step, use threshold 1, weight 0.5 and reset to 0 on firing. The source spike alone cannot update q before delivery is due. At t+1 the simulator collects due inputs, obtains 1.1 and triggers a spike and reset. Without this event q stays at 0.6. These are teaching parameters. The neuron model defines integration, decay and refractory behavior.

In this teaching network, population A contains s and p, and population B contains r and q. The A→B projection has one edge s→q and the B→A projection has one edge r→p. Both delays are one step. All four neurons use the same model and this example assumes no refractory period, so all four update at t+1. If only s fired at t, the firing list for delay one contains only s. Synapse work delivers one contribution of weight 0.5 along s→q. With neither source firing at t, the same four neurons update and zero contributions are delivered. The static synapse kernel selects a firing list by delay, looks up outgoing connections by source and delay, and adds each weight to the target input. A separate neuron kernel selects neurons outside their refractory period and updates their state. [Synapse kernel](https://github.com/CRAFT-THU/BSim/blob/44e8875092a4c78437aa15d98c1bf44958249b21/bsim/code_gen/static.compute.cu#L13-L41) · [Neuron kernel](https://github.com/CRAFT-THU/BSim/blob/44e8875092a4c78437aa15d98c1bf44958249b21/bsim/code_gen/lif_curr_exp.compute.cu)

![Compare a due event with a silent step. Inspect the potential before threshold testing and after reset.](@asset/bsim-event-step/steps.en.html?instance=bsim-event-step)

[Key states (standalone page)](index.en.html)

| Step and path | Starting q | Integrated potential | q spike / final potential |
| --- | --- | --- | --- |
| t: s fires, delay 1 | 0.6 | 0.6 | 0 / 0.6 |
| t+1: due input | 0.6 | 1.1 | Pending test |
| t+1: test with due input | 0.6 | 1.1 | 1 / 0 |
| Repeat t+1: no due input | 0.6 | 0.6 | 0 / 0.6 |

## How can two runs be compared?

Repeat the example with s firing every step and then with s silent for several steps. Run each case for the same number of steps and record the delivered events and elapsed time. This gives simulation steps per second under two event loads. If source and target reside on different GPUs, cross-device delivery requires communication. Multiple events can travel in one batch. Report connectivity, device placement and batching for both timed runs.
