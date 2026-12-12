---
kb_id: information_9b050e4c91b3
type: information
project: 数据流小站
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
  related: ["information_d85140e8b9c7","information_52673b947984","information_483597ea2254"]
  derived_from: []
  supersedes: []
---

# Multiscale liquid state machines

A multiscale liquid state machine (MLSM) integrates streams using spiking neurons with different response times. The liquid pool is a recurrent population of neurons. An input changes its state, so a classifier reading current activity can also use traces of earlier inputs. [Yu et al., Fig. 2 and Multiscale liquid state machine](https://doi.org/10.1126/scirobotics.abm6996)

## How long does an input persist?

Isolate decay with initial state zero and update u(t)=k·u(t−1)+x(t), where k is the retention fraction. Give two units 16, 0, 0. Retaining half leaves 4 at tick three. Retaining three quarters leaves 9.

![Add 4 at tick two. Follow the dashed paths to check that the final states change to 6 and 12.](@asset/mlsm-decay/trace.en.html?instance=mlsm-decay)

## Time scales inside the pool

This recurrence isolates memory duration. In [NeuroGPR](../information_d85140e8b9c7/index.en.md), frames, events and [motion cues](../information_52673b947984/index.en.md) project to distinct regions with local inhibition and connections across regions. Under the local competition rule, only the 20% of neurons with the highest membrane potentials may fire. The actual neurons have membrane potentials, adaptive currents and thresholds. Backpropagation through time tunes synaptic weights and dynamics together.

Slower decay keeps older cues longer, including potentially stale headings after a turn. Multiple time scales give the readout access to both transient and persistent evidence.
