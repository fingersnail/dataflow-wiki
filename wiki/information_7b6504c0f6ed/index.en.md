---
kb_id: information_7b6504c0f6ed
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:36:26Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:36:26Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://web.cs.ucla.edu/~tamir/papers/isca88.pdf
    - https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf
  related: ["information_4876c178d00e","information_688c231f2929","information_02aa54680063"]
  derived_from: []
  supersedes: []
---

# Elastic FIFO Pool

An elastic FIFO pool divides on-chip storage into reusable pages. Queues have independent heads and tails but share free pages. One queue can grow into space another has yet to use.

## Page chains and order

Suppose a page holds two tiles. X fills P0 and Y owns P1. Appending 7 to X links a free P2 after P0 despite P1 lying between them. The read engine follows links rather than consecutive physical numbers.

![Give P2 to Y first and follow the next X tile. Assume a reserved DRAM range has room.](@asset/elastic-pool/trace.en.html?instance=elastic-pool)

## Returning pages

If no page is free, later tiles can spill to DRAM while preserving logical order. P0 cannot return while any reader still needs its second tile. The slowest reader tracked by the [tensor directory](../information_4876c178d00e/index.en.md) can thus limit another queue's growth.

Compare [DAMQ shared allocation](https://web.cs.ucla.edu/~tamir/papers/isca88.pdf) and [Buffets release after reuse](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf). Larger pages shorten chains but can strand more space in partially occupied tails.
