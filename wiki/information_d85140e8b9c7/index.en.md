---
kb_id: information_d85140e8b9c7
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T09:45:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T09:45:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://doi.org/10.1126/scirobotics.abm6996
  related: ["information_fc453548e733","information_52673b947984","information_9b050e4c91b3","information_6fafbb572aa5"]
  derived_from: []
  supersedes: []
---

# Multimodal place recognition with NeuroGPR

NeuroGPR combines sensors to recognize previously visited places. A single photograph may not distinguish similar corridors. Changes in brightness during a turn, heading and relative motion time provide additional evidence. The parallel computations support one place decision. [Yu et al., Science Robotics, Fig. 2](https://doi.org/10.1126/scirobotics.abm6996)

## Hardware links and network links

A dynamic vision sensor (DVS), RGB-D camera and inertial measurement unit (IMU) connect to a Jetson Xavier NX host. It preprocesses data and supplies a multimodal hybrid neural network on [Tianjic](../information_fc453548e733/index.en.md). The separate [TianjicX](../information_6fafbb572aa5/index.en.md) study investigates scheduling concurrent tasks.

A convolutional network (CNN) handles frames and a spiking network (SNN) processes visual events. Three [continuous attractor networks](../information_52673b947984/index.en.md) represent relative position, heading and motion time. When the robot stops, relative motion time stays constant so a pause does not add travel time. The three sensors and five feature streams do not correspond one to one.

![Switch between frame F and event E. Only the selected path is highlighted. Other paths remain active. Here z denotes features and μ denotes mean population activity.](@asset/neurogpr-streams/trace.en.html?instance=neurogpr-streams)

## From several streams to one decision

Features project to different regions of a [multiscale liquid state machine](../information_9b050e4c91b3/index.en.md) that exchange spikes. A linear classifier reads mean population activity to identify a place. If visual evidence weakens, the value of other cues depends on the scene and training data.
