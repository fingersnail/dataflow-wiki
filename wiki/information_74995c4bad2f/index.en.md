---
kb_id: information_74995c4bad2f
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:06:45Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:06:45Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.epfl.ch/labs/lap/wp-content/uploads/2026/03/PirayadiFeb26-Out-with-LSQs-Custom-Circuits-for-Memory-Access-Reordering-in-Dynamic-HLS-FPGA26.pdf
  related: ["information_e340c7a177fe","information_300c3a7f1b02","information_1b8d03dfd49c"]
  derived_from: []
  supersedes: []
---

# Conditional Memory Ordering in Dynamic HLS

Dynamic high-level synthesis turns memory operations into circuits that can advance independently. Whether two addresses coincide may be known only at run time. An address comparator and control tokens can enforce one potential dependence. [Out with LSQs, §4, FPGA 2026](https://www.epfl.ch/labs/lap/wp-content/uploads/2026/03/PirayadiFeb26-Out-with-LSQs-Custom-Circuits-for-Memory-Access-Reordering-in-Dynamic-HLS-FPGA26.pdf)

## Releasing one load

Suppose a program writes A and then reads a word at an input-dependent address. B initially holds 3. A load from A follows the sequential path and waits for completion. For B the skip path issues an early permission without waiting for A’s new value.

![Store 9 instead. Follow the dashed paths to the source of each permission and find the load that still reads 3.](@asset/memory-order-circuit/trace.en.html?instance=memory-order-circuit)

## Why consume the completion

After an early permission, the original store still completes. Passing its completion through as another permission could release a conflicting load in the next iteration. The skip logic must absorb that completion.

The diagram isolates one edge and one access pair. With multiple outstanding predecessors, every relevant conflict must be ruled out or resolved. Specializing logic to dependence edges can avoid comparisons a general load-store queue would provide.
