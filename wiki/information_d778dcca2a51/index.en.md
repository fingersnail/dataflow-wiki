---
kb_id: information_d778dcca2a51
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:23:14.654Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:31:33.606Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf
    - https://github.com/szuckerm/DARTS
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# The DARTS Runtime

The Delaware Adaptive Run-Time System (DARTS) schedules short run-to-completion codelets on multicore processors. A threaded procedure (TP) groups codelets that share an invocation context. Scheduling a new TP and assigning an enabled codelet to a worker are separate decisions. Both affect where data reside and which queue can accumulate work. [Suetterlein, thesis, ch. 4](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=49)

## Where should the graph be split?

Let A compute 2×3, B compute 4×5, and J sum both products. J starts with dependency count two. A coarse mapping wraps each branch in a child TP. TP schedulers can distribute pending procedures across clusters. A fine mapping creates A and B as initially enabled codelets inside one TP. The trace picks a legal order in which A finishes first.

![Choose a scheduling granularity and trace the same fork and join.](@asset/darts-ready-pools/trace.en.html?instance=darts-ready-pools)

| Event | Procedure work | Enabled codelets | Outstanding at join J |
| --- | --- | --- | --- |
| Submit the graph | P | — | 2 |
| Distribute procedures | PA, PB | — | 2 |
| Distribute within one procedure | — | A, B | 2 |
| Finish A | — | B pending or dispatched | 1 |
| Finish B | — | J | 0 |

## Which queue feeds a worker?

The implementation has TP and codelet schedulers. In the thesis’s static policy an enabled codelet enters its designated scheduler’s queue. In the dynamic policy schedulers in a cluster compete for a shared ready queue. The TP layer can also steal pending procedures from other clusters. Whether a worker with no local work can take another worker’s queued codelet therefore depends on policy. Neither mapping changes J’s requirement that 6 and 20 be available before it can compute 26. [Thesis, §4.2.1.4](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=54), [DARTS source](https://github.com/szuckerm/DARTS). The figure is a hand trace. The evaluations in the primer (sections 3.3.2–3.3.3) use specific applications and platforms.
