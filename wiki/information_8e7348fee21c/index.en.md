---
kb_id: information_8e7348fee21c
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:35:49Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:35:49Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_40d04e54c2b2","information_4876c178d00e","information_8538a6c31149","information_78eda4a1920c"]
  derived_from: []
  supersedes: []
---

# Dataflow Page Table (DPT)

A dataflow page table combines pending work, execution conditions and addresses in a core-local entry. Routing a segment registers both the work and the locations the read engine will visit.

## Indexing by use

Suppose X feeds Y = XW and U = XV. The weights and destinations differ. Two entries can refer to the same stored X but need separate pending counts. The [tensor directory](../information_4876c178d00e/index.en.md) tracks all readers and global locations.

![MM denotes matrix multiplication. Select three single-row tiles for an array accepting two rows per firing.](@asset/dataflow-page-table/trace.en.html?instance=dataflow-page-table)

## Firing and addressing

Firing fields describe the opcode, remaining [assignment flow](../information_40d04e54c2b2/index.en.md) tiles, placement readiness and destination. With three tiles, valid weights, room for two outputs and a free array, [one firing](../information_78eda4a1920c/index.en.md) leaves one pending. Incomplete weights block all three despite valid addresses.

Ranges use a base and length. In tile units the three addresses are 0x40, 0x41 and 0x42. After two reads, 0x42 is next. At a region boundary the engine advances to another pair. Excessive fragmentation can exhaust a finite descriptor budget.

Compare the [Delta argument buffer, §4](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf). Ask both whether a job can issue and whether the entry locates its first operand.
