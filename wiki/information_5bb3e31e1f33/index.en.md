---
kb_id: information_5bb3e31e1f33
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:13:02.484Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:32:42.326Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# The EARTH Multithreaded Architecture

EARTH (Efficient Architecture for Running THreads) groups sequential instructions into short threads called fibers. Fibers of one procedure activation share an activation frame, a block holding local data for that call. An execution unit (EU) runs ready fibers, while a synchronization unit (SU) handles signals and communication. Suppose a fiber must add a remote 6 to a local 4. Its EU can execute other ready work while those values travel. [Theobald, dissertation, ch. 4](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content#page=96)

## From producer to ready queue

P is the producer node and Q the consumer node. C is the fiber on Q that will read both values. A split-phase transfer lets P submit a request now and Q complete the deposit later. The sender can finish after issuing the request. The destination counts a synchronization event only after depositing the data. A sync slot holds the current count, reset count and fiber entry point. A ready-queue entry identifies code and frame. The operands stay in node memory.

1. EU on P → event queue → SU on P.
2. SU on P → network → SU on Q → frame location x. Signal after deposit.
3. Local producer on Q → frame location y. Signal after writing.
4. SU on Q counts down to zero → enqueue (frame ID, C’s entry point) → EU on Q dequeues and runs C.

The two alternative rows both start from the initial state. Storing a value alone leaves the count unchanged. A separate signal follows each write. The first takes the count from 2 to 1. The second enables C.

![Deliver a remote value and a local signal. When does the consumer appear in the ready queue?](@asset/earth-sync-slot/trace.en.html?instance=earth-sync-slot)

| Event | Frame on Q (x,y) | Signals outstanding at SU | Ready queue / EU |
| --- | --- | --- | --- |
| Allocate consumer frame | —, — | 2 | — / — |
| Alternative 1 · store remote x=6, then signal | 6, — | 1 | — / — |
| Alternative 2 · store local y=4, then signal | —, 4 | 1 | — / — |
| Deliver and signal the other input | 6, 4 | 1 → 0 → 2 | C / — |
| Dispatch C to EU | 6, 4 | 2 | — / C |

## How does MANNA implement these roles?

On EARTH-MANNA-D the application processor executes EU work. A communication processor runs the runtime responsible for most SU work. Both processors can access the event and ready queues in shared memory. EARTH-MANNA-S performs both roles on one processor. Data deposition, count-to-zero and queue insertion can therefore be traced on either mapping, while the ability to service signals concurrently with user code depends on the implementation. [Theobald, ch. 7](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content#page=182). See Gao and Dennis, *Dataflow Model of Computation*, sections 2.2.3 and 2.2.6. [Single-processor mapping](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content#page=185).
