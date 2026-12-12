---
kb_id: information_4ca4c65ff73b
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:08:24Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:08:24Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2501.09118
  related: ["information_7b2b359cc414","information_dfdb344e1e87","information_a1f6e680e66a"]
  derived_from: []
  supersedes: []
---

# Loop Permutation and Streaming in Stream-HLS

Stream-HLS derives dataflow tasks from loop nests. The compiler decides which tasks can overlap production with consumption and how to distribute compute resources. One key condition is whether write and read orders agree. [Stream-HLS §3.4](https://arxiv.org/pdf/2501.09118)

## Interchanging two loops

Take rows [a,b] and [c,d]. An outer row loop and inner column loop write a, b, c, d. A column consumer wants c second. A FIFO cannot skip the b at its head, regardless of depth.

![Read the matrix, write sequence and requested sequence from top to bottom. Switch to row consumption and compare the second items.](@asset/stream-hls/trace.en.html?instance=stream-hls)

Independent writes allow interchanging producer loops to send a, c, b, d. The panels compare the opposing order with the adjusted order for either consumer. A recurrence across rows would require checking the legality of interchange first.

## Constraints across the graph

A task can feed multiple consumers. Fixing one edge may require a [converter](../information_dfdb344e1e87/index.en.md) on another or change the initiation interval of an internal recurrence. Stream-HLS considers access functions, task timing and resource limits when choosing loop orders and parallelism.
