---
kb_id: information_2a9c3947c21b
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:16:22Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:16:22Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2309.06180
    - https://arxiv.org/pdf/2406.10774
  related: ["information_72f9312417ec","information_8e7348fee21c","information_9b0fa970d5af"]
  derived_from: []
  supersedes: []
---

# PagedAttention and Copy-on-Write

PagedAttention divides a sequence’s key/value cache into fixed-capacity logical blocks. A block table locates physical storage. Consecutive logical blocks can occupy noncontiguous device memory, and requests or sampling branches can share a computed prefix. [Kwon et al., vLLM, §4](https://arxiv.org/pdf/2309.06180)

## The first write after branching

Give each block three token positions. Numbers stand for KV entries. Logical block zero of A and B points to physical block P7 containing 2 and 5 with reference count two. A writing its third slot in place would conflict with B appending a different entry.

![Inspect the copied prefix and append 9 to A. Compare the two block tables and the final slot of P7.](@asset/paged-attention/trace.en.html?instance=paged-attention)

Allocate P2 for A, copy the two entries and redirect A’s mapping. P7’s count falls to one. A appends to P2. B can later append to its exclusive P7 without a second copy.

## Full blocks and unused slots

For a full shared block, fresh entries can go into a new logical block while the old one remains shared. Large blocks reduce mapping entries but can increase tail waste and the cost of copying partial blocks. [Quest](../information_72f9312417ec/index.en.md) studies which pages a query needs to read.
