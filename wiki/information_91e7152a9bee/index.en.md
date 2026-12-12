---
kb_id: information_91e7152a9bee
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
    - https://doi.org/10.1126/scirobotics.abk2948
  related: ["information_6fafbb572aa5","information_d50e77e7f060","information_0816bd0b4b24"]
  derived_from: []
  supersedes: []
---

# The Rivulet execution model

Rivulet represents neural network activity through execution units with locations and times. A location can be a core and a time unit a scheduling window. One core in two slots gives two execution units. The same coordinates describe transfer between cores and retention within a core. [Ma et al., Fig. 2, Activity model](https://doi.org/10.1126/scirobotics.abk2948)

## Two mappings in the five-tuple

E lists occupied units, S holds static data such as weights and opcodes, and D holds dynamic activations and intermediate states. The fourth component assigns S to execution units. The fifth maps D to a source and destination pair whose destination time must be at least the source time.

## A static weight and a dynamic result

At (core 0, slot 1), weight 2 multiplies input 3 to produce 6. Weight 2 belongs to S and the intermediate 6 belongs to D. The consumer adds 1. Changing cores requires a transfer. Staying on one core still requires retaining 6 until use. Blue cells show execution and the amber slot holds a pending value.

![Delay consumption to slot three. Which value must survive the idle second slot? Animation stops denote processing stages.](@asset/rivulet-time/trace.en.html?instance=rivulet-time)

Coordinates specify dependency endpoints. Feasibility also depends on storage, transmission latency and [group timing](../information_d50e77e7f060/index.en.md) on [TianjicX](../information_6fafbb572aa5/index.en.md).
