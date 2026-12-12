---
kb_id: information_17edd8de12f5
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
    - https://arxiv.org/pdf/1901.10351
  related: ["information_8c760cb2f165","information_4b0acd4f520c","information_f061784cc361"]
  derived_from: []
  supersedes: []
---

# MVM coalescing in PUMA

PUMA is a programmable memristor-based inference accelerator. A core can contain multiple matrix-vector multiplication units (MVMUs). The compiler coalesces compatible matrix-vector multiplications (MVMs) into one instruction so that multiple units can start together. The mask operand in an MVM instruction selects which units to activate. [Ankit et al., PUMA, Section 5.3.2](https://arxiv.org/pdf/1901.10351)

## Same core, distinct units, independent work

Use one-element vectors. Unit A computes 2×3 and B computes 3×4. With both inputs ready, one issue round yields 6 and 12. If B uses A's output it must wait for 6 to compute 18. Programming both arrays with weights does not remove the dependency.

![Change B's input. Does 6 traverse the middle path? A round counts one issue event, not hardware cycles.](@asset/puma-issue/trace.en.html?instance=puma-issue)

## Why consumption time matters

If B is consumed much later, early production ties up registers. PUMA prioritizes tiles of one large MVM and considers when results are consumed. Coalescing targets issue and register pressure. [ISAAC bit serialization](../information_4b0acd4f520c/index.en.md) concerns readout rounds inside a multiplication.
