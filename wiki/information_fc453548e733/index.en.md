---
kb_id: information_fc453548e733
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:23:32Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:25:07Z'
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

Consider a hybrid core with ANN input and SNN output. Initialization sets the axon and soma modes independently. They stay fixed while this application runs. The ANN-mode axon parses the incoming packet as a numerical activation. The shared dendrite multiplies inputs by synaptic weights and accumulates them. The SNN-mode soma updates its membrane potential from the weighted result and emits a spike when its firing condition is met. The router forwards the event packet to the destination core, whose axon receives it in SNN mode. [Pei et al., Methods, “Unified routing infrastructure” and “Hybrid configuration”](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=7) · [Extended Data Fig. 1](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=10)

> Numerical input → ANN axon unpacks → shared dendrite weights and sums → SNN soma tests threshold and fires → router → destination axon

## What does each bicycle path carry?

A convolutional neural network (CNN) detects objects and a continuous attractor neural network (CANN) tracks the person. A spiking neural network (SNN) classifies voice input. A neural state machine (NSM) selects enables and actions. A multilayer perceptron (MLP) controls balance. The symbol φ₃ denotes the target rotation angle sent to the motor controller.

![Choose a message path and follow it to its receiver. Which modules receive an enable signal, and who receives the final target angle?](@asset/tianjic-hybrid/steps.en.html?instance=tianjic-hybrid)

[Message paths (standalone page)](index.en.html)

| Path | Sender | Message | Receiver |
| --- | --- | --- | --- |
| Vision and tracking | Camera | 70×70 grayscale image | convolutional neural network (CNN) |
| Vision and tracking | Vision CNN | Initial human coordinates | Tracking-image crop |
| Vision and tracking | Image crop | Cropped human image | continuous attractor neural network (CANN) |
| Vision and tracking | CANN | Tracked coordinates | Tracking-angle calculation |
| Speech classification | Microphone feature extraction | 510 voice features | spiking neural network (SNN) |
| Speech classification | Speech SNN | Voice-recognition signal is_voice from classification | neural state machine (NSM) |
| Speech classification | Speech SNN | Recognized command | Voice-command execution module |
| Decision and control | Vision CNN, speech SNN, hybrid core | Detection, voice recognition, readiness feedback | neural state machine (NSM) |
| Decision and control | NSM | Detection enable C_en | convolutional neural network (CNN) |
| Decision and control | NSM | Tracking enable A_en | continuous attractor neural network (CANN) |
| Decision and control | NSM | Action signal (e.g., avoid obstacle) | Hybrid functional core |
| Balance and motor | Direction-control and sensor inputs | Angles, angular velocity, speed, … | multilayer perceptron (MLP) |
| Balance and motor | MLP | target rotation angle φ₃ | Motor controller |

The vision CNN estimates confidence scores and coordinates for people and obstacles from a 70×70 grayscale image. The tracking path uses the initial human coordinates to crop the image. The CANN produces tracked coordinates from which the tracking angle for direction control is derived. Microphone input is converted into 510 voice features. The speech SNN has seven output classes, including noise. Figure 4b distinguishes the voice-recognition signal sent to the NSM from the command sent to the voice-command execution module.

The NSM receives detection and voice-recognition signals and feedback from hybrid functional cores. Depending on its state, it enables visual modules and signals actions such as obstacle avoidance to downstream hybrid cores. The balance MLP uses target and adjusted angles, angular velocity, bicycle speed and other inputs to compute φ₃. The motor controller receives this angle and drives the motor. [Fig. 4b](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=5) · [Extended Data Table 3](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=19)

## Input interpretation and output coding within a core

Axons receive routed data, dendrites combine weighted inputs and the soma applies its configured neuron update. Axon and soma modes can be configured separately, allowing a core to read numerical ANN inputs and emit spikes. A receiver needs to know whether an edge carries a value or an event and to which step an event belongs. An application enable signal can gate a module while the chip keeps its configuration. [Pei et al., Methods and Extended Data Fig. 1](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf)

### Two readouts for the same weighted input

A discrete teaching model isolates the output encoding. Two steps each supply one nonnegative value x with weight one. A numeric readout emits each weighted sum. An integrate-and-fire readout adds the input to the saved potential, emits one event at threshold three and resets to zero. With x=2 the first weighted sum is positive while the event edge remains silent. The threshold and reset are teaching choices for examining the mode boundary.

### Switch the soma readout and trace the receiving edge

Both steps receive x. Start at potential zero. Inspect the routed payloads and state after each step. The numeric readout uses a stateless identity activation.

![Switch the soma readout and trace the receiving edge](@asset/tianjic-hybrid/lab.en.html?instance=experiment)

| x | Soma readout | Weighted sums | Values or event bits | Saved potentials |
| --- | --- | --- | --- | --- |
| 2 | Integrate and fire | 2,2 | 0,1 | 2,0 |
| 2 | Numeric | 2,2 | 2,2 | — |
| 1 | Integrate and fire | 1,1 | 0,0 | 1,2 |
