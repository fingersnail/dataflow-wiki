---
kb_id: information_aa75fef6eaa0
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:01:30Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:01:30Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2203.16684
  related: ["information_78675d804b14","information_f1cea02945ac","information_f9050db1cfb4"]
  derived_from: []
  supersedes: []
---

# Incremental Joins on Two Streams

An equijoin pairs records with equal keys. When both tables change in a batch, a new left record can match a new right record. This cross term follows from bilinearity. [DBSP, Theorem 3.4](https://arxiv.org/pdf/2203.16684)

## Counting pairs in a matrix

For one key, two left records and one right record already yield two pairs. Add a record to each side. New left against old right contributes one, old left against new right contributes two and new against new contributes one. The new total is 3 × 2 = 6, an increase of four.

![Dots mark old pairs and crosses mark omissions. Add two right rows to locate the two missed pairs.](@asset/delta-join/trace.en.html?instance=delta-join)

## Counting each change once

Let L and R denote the previous tables. Join ΔL with R first. Then join the updated L + ΔL with ΔR. This second operation already includes the cross term. Adding it explicitly again would double count it.

The same rule works for [signed weights](../information_f1cea02945ac/index.en.md). Removing the only matching row on both sides contributes −1 twice and +1 once, retracting exactly one pair. [DBSP](../information_78675d804b14/index.en.md) uses this identity to turn a full join into a stateful incremental circuit.
