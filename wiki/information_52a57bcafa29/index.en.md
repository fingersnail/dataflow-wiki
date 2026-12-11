---
kb_id: information_52a57bcafa29
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:24:23Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:03:24Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1177/1094342016672080
    - https://udspace.udel.edu/server/api/core/bitstreams/26f5ea47-9fee-41cd-a000-53bf23860379/content#page=27
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# HAMR and the Flowlet model

HAMR is an in-memory cluster engine for batch and stream processing. Its runtime can schedule work asynchronously. A downstream stage can process records that have arrived while an upstream stage continues reading. [Wu et al., HAMR abstract](https://doi.org/10.1177/1094342016672080)

A Flowlet is one processing stage in a workflow. Directed edges carry key–value pairs between stages. A stage can have one or more partitions. Each performs the stage’s operation on the records assigned to it. A partitioner maps each incoming record to a partition of the destination stage. [Liu, §4.1 and Fig. 4.2](https://udspace.udel.edu/server/api/core/bitstreams/26f5ea47-9fee-41cd-a000-53bf23860379/content#page=27)

## Where do red records from two inputs meet?

Input partition 0 reads “red blue” and input partition 1 reads “red”. The reader (Resource) supplies text, the tokenizer (Transform) emits one (word,1) record per word, and the counting stage (KeyValueStore) increments the word’s count when it processes that record. K0 and K1 are two destination partitions of one counting Flowlet. Each stores its local counts. The shuffle partitions records by their word key: red goes to K0 and blue to K1.

![Follow red and blue from the same input partition. Pause with the last red record in flight. Can the batch totals be reported yet?](@asset/hamr-keyed-flow/steps.en.html?instance=hamr-keyed-flow)

[Key states (standalone page)](index.en.html)

| Observation | Record path | Batch progress | Red / blue |
| --- | --- | --- | --- |
| First red counted | Input 0 → (red,1) → K0 | 1 counted | 1 / 0 |
| Blue counted | Input 0 → (blue,1) → K1 | 2 counted | 1 / 1 |
| Last red in flight | Input 1 → (red,1) → K0 | Input ended. 3 emitted, 2 counted | 1 / 1 |
| Last red counted | Input 1 → (red,1) → K0 | Input ended. 3 emitted, 3 counted (final) | 2 / 1 |

The batch total of red=2 and blue=1 is final only once input has ended and every record emitted for that batch has reached its destination and been counted. Between the last two rows no new input is read. K0 processes the record already in flight. The same stages can handle continuous input. A subsequent red takes a cumulative counter from 2 to 3. If that red belongs to a new window with a fresh counter, its count in that window is 1.
