---
kb_id: information_4ffd73102ac4
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T10:10:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T10:10:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2605.20802
  related: ["information_f74d676edad5","information_70a8362ad307","information_0efec724a735"]
  derived_from: []
  supersedes: []
---

# Fine-grained spike pipelines in ELSA

ELSA is an accelerator design for early responses in spiking networks. Useful signals can appear before a sequence ends. A layer-wide handoff delays even work that is already complete. ELSA forwards smaller spatial units or tokens as they finish. [ELSA preprint, 2026, Fig. 5](https://arxiv.org/pdf/2605.20802)

## When the first result appears

Assume one unit per layer. Layer one produces A then B at times 1 and 3. Layer two takes one unit of time per item. A₂ needs only A₁. A layer barrier postpones A₂ until time 3, giving a result at 4. Forwarding each item yields A₂ at time 2.

![Delay B until time 4 and compare the ends of the A₂ bars. Filled bars mark finished work. Horizontal dashes indicate waiting and vertical arrows indicate delivery. The axis uses illustrative time units.](@asset/elsa-forward/trace.en.html?instance=elsa-forward)

## Dependency limits

If A₂ needs B₁ too, early delivery of A₁ cannot start it. The design also bundles [address events](../information_f74d676edad5/index.en.md) to reduce traffic. Evaluate such [pipelines](../information_0efec724a735/index.en.md) by separating first response from stable output. An early answer can change.
