---
kb_id: information_483597ea2254
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:22:03Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:22:03Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://github.com/CRAFT-THU/BSim
    - https://craft.cs.tsinghua.edu.cn/zh/publication/high-performance-simulation-of-spiking-neural-network-on-gpgpus/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# BSim and spiking-network simulation on GPUs

BSim decomposes spiking neural network (SNN) simulation into batches of neuron and synapse work for graphics processing units (GPUs). A synaptic delivery requires a source spike. A target with no new input can still need a time-dependent state update. Combining compatible work across populations or projections can fill parallel execution units. Traversing fan-out only for active sources avoids redundant deliveries. [Authors’ paper summary](https://craft.cs.tsinghua.edu.cn/zh/publication/high-performance-simulation-of-spiking-neural-network-on-gpgpus/) · [BSim implementation](https://github.com/CRAFT-THU/BSim)

## Trace a due synaptic event

Suppose source s fires at step t and its synaptic delay to q is one step. For a hand calculation, set q’s normalized pre-integration potential to 0.6, omit leak this step, use threshold 1, weight 0.5 and reset to 0 on firing. The source spike alone cannot update q before delivery is due. At t+1 the simulator collects due inputs, obtains 1.1 and triggers a spike and reset. Without this event q stays at 0.6. These are teaching parameters. The neuron model defines integration, decay and refractory behavior.

![Compare a due event with a silent step. Inspect the potential before threshold testing and after reset.](@asset/bsim-event-step/steps.en.html?instance=bsim-event-step)

[Key states (standalone page)](index.en.html)

| Step | Pending | Integrated potential | q spike / final potential |
| --- | --- | --- | --- |
| Source fires | s→q @ t+1 | 0.6 | 0 / 0.6 |
| Deliver and integrate | — | 1.1 | Pending test |
| Threshold and reset | — | 1.1 | 1 / 0 |
| Silent alternative | — | 0.6 | 0 / 0.6 |

## How can two runs be compared?

Repeat the example with s firing every step and then with s silent for several steps. Run each case for the same number of steps and record the delivered events and elapsed time. This gives simulation steps per second under two event loads. Placing q on a different GPU adds a device transfer for each delivered event, so report placement and connectivity when comparing timings.
