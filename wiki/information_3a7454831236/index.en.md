---
kb_id: information_3a7454831236
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:09:27Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:09:27Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2410.13079
  related: ["information_8eb9864c1e64","information_0efec724a735","information_110200e78324"]
  derived_from: []
  supersedes: []
---

# RapidStream IR and Inter-Region Pipelining

RapidStream IR represents modules, interfaces and connections between high-level synthesis and physical design. Modules joined by one logical edge may end up far apart on an FPGA. Requiring the entire route to complete in one cycle can limit clock frequency. [RapidStream IR paper](https://arxiv.org/pdf/2410.13079)

## Segmenting a long wire

Split a route into two stages with a register between them. Assume one input per cycle and an always-ready receiver. A reaches the register after cycle 1 and the sink after cycle 2 while B enters the register. A, B and C arrive after cycles 2, 3 and 4.

![Choose three stages and inspect both registers and the first arrival after cycle 3.](@asset/rapidstream-pipeline/trace.en.html?instance=rapidstream-pipeline)

## Where stages are legal

The tool must know which signals belong together and which links tolerate extra latency. A [stream interface](../information_8eb9864c1e64/index.en.md) must coordinate data, validity and backpressure. Delaying one side of a fixed-cycle rendezvous can pair unrelated inputs.

Three stages take five cycles for three items and still sustain one item per cycle after filling. Elapsed time also depends on clock period. With no clock improvement, added stages only increase first-item latency in this example.
