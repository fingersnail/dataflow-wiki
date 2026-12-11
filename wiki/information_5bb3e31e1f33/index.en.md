---
kb_id: information_5bb3e31e1f33
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:13:02.484Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:13:02.484Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.collectionscanada.gc.ca/obj/s4/f2/dsk1/tape7/PQDD_0024/NQ50269.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# The EARTH Multithreaded Architecture

EARTH (Efficient Architecture for Running THreads) groups sequential instructions into short threads called fibers. Fibers of one procedure activation share a frame. An execution unit (EU) runs ready fibers, while a synchronization unit (SU) handles signals and communication. Suppose a fiber must add a remote 6 to a local 4. Its EU can execute other ready work while those values travel. [Theobald, dissertation, ch. 4](https://www.collectionscanada.gc.ca/obj/s4/f2/dsk1/tape7/PQDD_0024/NQ50269.pdf#page=94)

## From producer to ready queue

In the worked example a producer on P initiates a split-phase transfer to Q. The sender can finish after issuing the request. The destination counts a synchronization event only after depositing the data. A sync slot holds the current count, reset count and fiber entry point. A ready-queue entry identifies code and frame. The operands stay in node memory.

```text
EU on P → request → SU on P → network → SU on Q → node memory [frame.x]
                                                  write complete ↓
Local producer on Q → frame.y → local signal ───────────────→ sync slot
                                                                ↓
                                                         ready queue → EU on Q
```

Each path supplies one signal. The first takes the count from 2 to 1. The second enables C.

![Deliver a remote value and a local signal. When does the consumer appear in the ready queue?](@asset/earth-sync-slot/trace.en.html?instance=earth-sync-slot)

| Event | Frame on Q (x,y) | Signals outstanding at SU | Ready queue / EU |
| --- | --- | --- | --- |
| Allocate consumer frame | —, — | 2 | — / — |
| Deliver x=6 over network | 6, — | 1 | — / — |
| Write y=4 locally | —, 4 | 1 | — / — |
| Deliver and signal the other input | 6, 4 | 1 → 0 → 2 | C / — |
| Dispatch C to EU | 6, 4 | 2 | — / C |

## How does MANNA implement these roles?

On EARTH-MANNA-D the application processor executes EU work. A communication processor runs the runtime responsible for most SU work. Both processors can access the event and ready queues in shared memory. EARTH-MANNA-S performs both roles on one processor. Data deposition, count-to-zero and queue insertion can therefore be traced on either mapping, while the ability to service signals concurrently with user code depends on the implementation. [Theobald, ch. 7](https://www.collectionscanada.gc.ca/obj/s4/f2/dsk1/tape7/PQDD_0024/NQ50269.pdf#page=181). See the primer,
