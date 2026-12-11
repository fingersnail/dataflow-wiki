---
kb_id: information_5bb3e31e1f33
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:13:02.484Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:19:44.988Z"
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

## Nodes, queues and activation frames

![From a remote write on P to dispatch of a consumer on Q.](@asset/earth-sync-slot/architecture.en.html?instance=earth-architecture)

Follow a push from node P to node Q. The request enters P’s event queue and crosses the interconnect to Q’s synchronization unit. On Q, the value stays in the local activation frame. A descriptor in the ready queue identifies the fiber that can execute. The two close-ups trace the paths taken by data and events. [Theobald, §4.2, Figure 4.11](https://www.collectionscanada.gc.ca/obj/s4/f2/dsk1/tape7/PQDD_0024/NQ50269.pdf#page=116)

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

On EARTH-MANNA-D the application processor executes EU work. A communication processor runs the runtime responsible for most SU work. Both processors can access the event and ready queues in shared memory. EARTH-MANNA-S performs both roles on one processor. Data deposition, count-to-zero and queue insertion can therefore be traced on either mapping, while the ability to service signals concurrently with user code depends on the implementation. [Theobald, ch. 7](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content#page=182). [Single-processor mapping](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content#page=185).

## Synchronization slots, frame identity and thread service

### Counting signals in place of instruction-level matches

EARTH gives the EU a sequence it can execute and gives the SU the job of tracking completed predecessors. A synchronization slot carries a current count, a reset value and information identifying the thread to enable. A producer first writes its data to the target activation frame and then signals the designated slot. The SU counts notifications; it does not inspect each array element. Generated code must therefore pair signals with logical predecessors. A missing signal can leave a full frame waiting. An erroneous duplicate signal can enable a consumer too early. [Theobald, EARTH model and synchronization slots](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content)

### Where can a ready thread wait?

Several fibers in an activation share a frame. A ready-queue entry identifies a frame and a code entry point. After the SU enqueues a consumer, the EU can still be busy finishing another fiber. The count has reset for future synchronization, while the queued work and its data belong to this round. Reusing the frame requires the old consumer to finish reading. Looking only at an occupied EU cannot distinguish missing data from work already waiting for service.

Shorter threads expose more opportunities for overlap at the expense of additional events, synchronization and dispatch. MANNA-D can overlap some of these operations on two processors. MANNA-S time-shares one processor between their responsibilities. A logical decrement is insufficient evidence for a platform timing claim. [Theobald, MANNA implementation](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content)

![Vary signal arrivals and EU availability to inspect the ready queue](@asset/earth-sync-slot/experiment.en.html?instance=earth-sync-slot-lab)

Without scripts: Three producers write 2, 4 and 6. The first two signals take the count from 3 to 2 to 1. The third reaches zero, resets it to 3 and enqueues C. Two busy EU steps leave the data intact. Service yields 12. Withholding signal three leaves the queue empty.
