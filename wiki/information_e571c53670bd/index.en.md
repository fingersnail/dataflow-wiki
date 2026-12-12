---
kb_id: information_e571c53670bd
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:03:27Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:03:27Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.vldb.org/pvldb/vol14/p3135-begoli.pdf
  related: ["information_d5f326149a79","information_a1a9f34055b5","information_04d15eaa3f90"]
  derived_from: []
  supersedes: []
---

# Event Time and Watermarks

Event time records when an event occurred. A watermark advances through an event-time domain as processing proceeds. Operators use it to judge completeness. Its reliability depends on what the source can guarantee. [Akidau, Begoli et al., watermark semantics and comparison](https://www.vldb.org/pvldb/vol14/p3135-begoli.pdf)

## Progress at a merge

Here W means no further record with timestamp below W is expected. A window [0,10) fires at 10. Active partition A has reached 12 but B reports 7. Taking the minimum leaves the merge at 7 because B could still send a record at 8.

![Change B’s next report and compare waiting with temporarily excluding an idle partition.](@asset/stream-watermark/trace.en.html?instance=stream-watermark)

## Idle inputs and late events

Ignoring idle B lets A advance the watermark to 12. If B resumes at 8, the emitted watermark cannot retreat. A subsequent record at 9 from B is late.

A guaranteed bound permits closing earlier windows. A heuristic based on observed delays may be wrong. A system can revise results during a retention period, route late events separately or drop them. Firing a window and discarding its state can therefore occur at different times.
