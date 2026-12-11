---
kb_id: information_52a57bcafa29
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:24:23Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:24:23Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1177/1094342016672080
    - https://doi.org/10.1007/s10766-017-0525-y
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# HAMR and the Flowlet model

HAMR is an in-memory cluster processing engine. A flowlet is a workflow node that processes records, with edges carrying key-value pairs. A node can run a sequence of operations. The runtime schedules nodes or partitions as their required records and resources become available. Where a chip dataflow edge might carry one operand to a multiplier, a HAMR edge can carry successive records for many words or users. [Wu et al., HAMR](https://doi.org/10.1177/1094342016672080)

## Send repeated words to the same counter

Suppose two input partitions receive “red blue” and “red”. A Resource reads text, and a Transform splits it and emits (word,1) for each word. A global flow shuffles by key, routing both red records to the same KeyValueStore partition. Blue can go to another. The owner updates its local count on each arrival. Counting independently in the two input partitions and emitting immediately would yield two red=1 results that still need merging.

![Advance one record at a time and compare source partitions with key ownership.](@asset/hamr-keyed-flow/steps.en.html?instance=hamr-keyed-flow)

[Key states (standalone page)](index.en.html)

| Step | Input | Key owner | Red / blue |
| --- | --- | --- | --- |
| First red | Partition 0 | red → K0 | 1 / 0 |
| Blue | Partition 0 | blue → K1 | 1 / 1 |
| Second red | Partition 1 | red → K0 | 2 / 1 |

For bounded input, the final result after both texts is red=2, blue=1. Continuous input can reuse the tokenizer, grouping and accumulator. A final count requires a window or input boundary. Gao and Dennis also describe collaborative-filter training in *Dataflow Model of Computation*, §6.4.2, Figs. 6.34–6.37. Rating records produce two indices, by user and by item. Downstream nodes initialize and update the corresponding feature vectors. A batch can supply stored ratings and a stream can feed new ratings along the same grouping edges. Iterative updates still need the parameters for the appropriate round. Reusing the graph requires defining its state and iteration boundaries. [Ju et al., DCF](https://doi.org/10.1007/s10766-017-0525-y)
