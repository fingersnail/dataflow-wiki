---
kb_id: information_fc453548e733
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:23:32Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:23:32Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.nature.com/articles/s41586-019-1424-8
    - https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=19
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Tianjic

Tianjic uses configurable functional cores (FCores) to run conventional artificial neural networks (ANNs), spiking neural networks (SNNs) and interfaces between them on one processor. An ANN layer applies weighted accumulation and activation to numerical inputs. A spiking configuration updates state over time and tests a threshold to emit an event. Interpreting traffic between cores therefore requires the modes at both ends. [Pei et al., Figs. 1–3](https://www.nature.com/articles/s41586-019-1424-8)

Within a core, the axon unit receives router inputs. The dendrite unit accumulates contributions with stored synaptic weights, the soma unit applies nonlinearity or firing logic and the router forwards outputs. Hybrid configurations let a group of cores turn one network’s results into a representation usable by another. A mapping must specify encoding, timing and destination cores. Gao and Dennis discuss the core path in *Dataflow Model of Computation*, §§6.3.5–6.3.7, pp. 347–351.

![Select the vision, speech or decision path and inspect its payload.](@asset/tianjic-hybrid/steps.en.html?instance=tianjic-hybrid)

[Key states (standalone page)](index.en.html)

| Step | Input | Computation | Output |
| --- | --- | --- | --- |
| Vision | 70×70 | ANN · CNN | Confidence, coordinates |
| Speech | 510 features | SNN | Command class |
| Decision | CNN + SNN + FCore | NSM | Enable, action |
| Balance | Angles, speed, … | ANN · MLP | φ₃ |

## Four interfaces in the bicycle demonstration

The visual convolutional network (CNN) takes 70×70 grayscale images and produces object confidences and coordinates. A continuous attractor neural network (CANN) tracks the person in a crop obtained from the initial coordinates. The speech SNN takes 510 converted voice features and classifies seven commands, including noise. A neural state machine (NSM) combines CNN, SNN and hybrid-core signals to enable modules and select actions. A multilayer perceptron (MLP) for balance uses target and adjusted angles, angular velocity, speed and other inputs to produce a target rotation angle for the motor controller. Extended Data Table 3 lists these interfaces. The chip performs network inference while sensors and motors handle acquisition and actuation. [Extended Data Table 3](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=19)
