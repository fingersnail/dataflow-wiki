---
kb_id: information_6073dc6bdb78
type: information
project: 数据流小站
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
    - https://arxiv.org/pdf/2505.06417
  related: ["information_2b451ba292da","information_a474289bc0b5","information_70a8362ad307"]
  derived_from: []
  supersedes: []
---

# Sigma-delta networks on Loihi 2

Sigma-delta networks transmit changes. The receiver accumulates them into local state. One Loihi 2 implementation uses microcode for rectification and fixed-point rescaling and lets one event carry a signed change. [Brehove et al., Sigma-Delta Neural Network Conversion on Loihi 2, Fig. 1](https://arxiv.org/pdf/2505.06417)

## Which value does the sender remember?

Start both ends at zero. Subtract the last communicated value from the current activation. Send and update the reference only if the absolute change exceeds threshold. With 4, 5, 2 and threshold 1 the receiver retains 4 at frame two. Frame three must send 2−4=−2. Sending the adjacent-frame difference −3 would incorrectly yield 1.

![Set the last value to 6. When do two increments of one accumulate enough to cross the threshold? ∅ marks silence.](@asset/sigma-delta-loihi/trace.en.html?instance=sigma-delta-loihi)

## What one skipped transmission saves

The scalar example assumes reliable delivery and omits quantization. As with an [event camera](../information_a474289bc0b5/index.en.md), the reference affects later decisions. Larger thresholds can save traffic but leave later layers using stale state. [Effective operation counts](../information_70a8362ad307/index.en.md) should distinguish binary spikes from valued events.
