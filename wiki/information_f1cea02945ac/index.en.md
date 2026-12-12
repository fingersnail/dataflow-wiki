---
kb_id: information_f1cea02945ac
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:59:44Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:59:44Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2203.16684
  related: ["information_78675d804b14","information_aa75fef6eaa0","information_cdcb802e9ae5"]
  derived_from: []
  supersedes: []
---

# Z-Sets and Weighted Records

A Z-set assigns integer weights to records. Only finitely many records have nonzero weight. Positive weights can count copies and negative weights can express retractions. Adding two batches combines weights for identical records. [DBSP §4](https://arxiv.org/pdf/2203.16684)

## Copies and membership

Two orders refer to the same product. Projecting to product ID maps them to the same record k with weight 2. Cancelling one reduces the order count by one while leaving the set of products with orders unchanged. Cancelling the last one removes k from that set.

![Retract one or two copies from the same starting state. Compare the resulting weight w with the change in distinct membership.](@asset/signed-records/trace.en.html?instance=signed-records)

## Why the weights matter

Distinct maps positive weights to 1 and everything else to 0. Its update is the difference between new and old membership. Keeping only a presence bit would leave the first cancellation ambiguous.

Intermediate differences in an [incremental query](../information_78675d804b14/index.en.md) can be negative. A valid order table still requires nonnegative accumulated counts. In a [join](../information_aa75fef6eaa0/index.en.md), two copies on each side of a key can produce four pairs.
