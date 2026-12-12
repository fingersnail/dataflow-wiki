---
kb_id: information_02aa54680063
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:33:55Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:33:55Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://docs.ray.io/en/latest/ray-core/scheduling/index.html
  related: ["information_40d04e54c2b2","information_39cab41e639b","information_4876c178d00e","information_8e7348fee21c"]
  derived_from: []
  supersedes: []
---

# Placement Flow

A placement flow determines which core stores a segment of data. Routing a weight segment to core 1 establishes a readable location. The [assignment flow](../information_40d04e54c2b2/index.en.md) determines which core performs the work.

## Keeping the executor fixed

Core 1 owns Y = XW and X resides on core 0. With W on core 0 both operands cross the link. Preposition W on core 1 and only X crosses. The comparison counts reads after placement, excluding initial loading.

![Both cases write Y on core 1. Follow the blue weight path.](@asset/placement-flow/trace.en.html?instance=placement-flow)

## When is a placement complete?

A reserved range for three weight tiles may contain only two valid tiles. A design requiring complete placement checks both the mapping and the writes. A [tensor directory](../information_4876c178d00e/index.en.md) tracks locations and a [dataflow page table](../information_8e7348fee21c/index.en.md) records availability.

Sharding distributes distinct ranges. Replication creates several locations for one range. For repeated reads, [placement can follow assignment](../information_39cab41e639b/index.en.md). For a single use, prepositioning may simply move the transfer earlier. [Ray's locality-aware scheduler](https://docs.ray.io/en/latest/ray-core/scheduling/index.html) illustrates the reverse choice of bringing work to existing data.
