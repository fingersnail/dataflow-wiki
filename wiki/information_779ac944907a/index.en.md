---
kb_id: information_779ac944907a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:22:56Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:21:06Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf
    - https://www.cs.cmu.edu/afs/cs/academic/class/15740-f19/www/papers/arvind90.pdf
  related: ["information_e0b6d771e85a"]
  derived_from: []
  supersedes: []
---

# I-structures

An I-structure lets a producer share a reference to an array while some elements are still undefined. Each slot may be written **at most once**. A reader can request a slot immediately. If nobody ever writes it, the request stays pending indefinitely and the reader receives no default value. Other slots can be filled and read independently. [Arvind, Nikhil and Pingali, §§5.1.2–5.1.4](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19)

## Descriptor, element address and reply destination

An array descriptor identifies a collection of slots. Given the descriptor and index, a consumer can form a fetch before the array is complete. The address selects an element; a separate destination identifies the computation expecting a reply. Two consumers may name one address and different destinations. Storage must retain both destinations for both successors to resume. [Arvind and Nikhil, §III.C](https://www.cs.cmu.edu/afs/cs/academic/class/15740-f19/www/papers/arvind90.pdf#page=7)

## Element-level synchronization, storage cost and indefinite reads

A slow element delays only computations that depend on it. Reading one empty slot k times accumulates k reply destinations. Filling it releases the readers and requires k replies. If two producers each read the other's still-empty slot before defining their own, both may wait forever. Single definition protects consistency but does not guarantee eventual production. [Memo 269, §5.1](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19)

![Issue reads and writes to two independent slots](@asset/istructure-deferred-read/lab.en.html?instance=istructure-deferred-read-lab)

R1 and R2 read slot 1. Store zero in slot 2 and let R3 read it: only R3 receives zero. Storing 7 in slot 1 releases R1=7 and R2=7. Storing either 7 or 8 there again is illegal. Reset to try another order.

## Who waits when the read precedes the write?

Suppose element i is newly allocated. A and B are two downstream operations that need it. Each read names the address and a destination for its reply. In the MIT tagged-token machine description, a location may be absent, waiting or present. The first read of an absent element records its destination and puts the slot into the waiting state. A second read adds another destination to the deferred set. The operations depending on those replies wait while unrelated work can continue. [Arvind and Nikhil, I-Structure Storage and Fig. 7](https://www.cs.cmu.edu/afs/cs/academic/class/15740-f19/www/papers/arvind90.pdf#page=7)

![Read an empty element twice before writing 7. Watch the deferred list clear and a third, later read obtain its value.](@asset/istructure-deferred-read/steps.en.html?instance=istructure-deferred-read)

| Event | Slot i | Deferred destinations | Replies issued |
| --- | --- | --- | --- |
| Allocate the array | Absent | — | — |
| A requests i | Waiting | A | — |
| B also requests i | Waiting | A, B | — |
| Producer writes 7 | Present: 7 | — | A=7, B=7 |
| C reads i later | Present: 7 | — | C=7 |

The first write of 7 makes slot i present. The controller issues replies carrying 7 to A and B, and a later read by C also returns 7. The figure shows when replies are issued. Their arrival times can differ. Once i is present, another write is a run-time error, whether it supplies 7 again or a different value such as 8. [Memo 269, §5.1.2, printed pp. 16–17](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19)

The storage controller inspects the slot state to choose between recording a destination and sending a reply. An Id program can request the value, but has no operation for testing whether the slot is empty, waiting or present and branching on that state. A program therefore cannot use the fact that A is waiting to choose a different output. [Memo 269, §§5.1.3–5.1.4](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19). [Arvind and Nikhil, §III.C, Fig. 7](https://www.cs.cmu.edu/afs/cs/academic/class/15740-f19/www/papers/arvind90.pdf#page=7)

## How does this differ from constructing a new array value for each update?

Take four slots numbered 1 through 4 and set i=2. A dash marks an undefined slot. [Memo 269, §3.2, functional array update](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=8)

| Read at i | Immutable array update | First write to an I-structure |
| --- | --- | --- |
| Before | The old array is `[4,2,6,1]`. Its reference reads 2. | Readers share `[4,—,6,1]`. An early read of i waits. |
| Supply 7 | A naive implementation copies the other three elements into a new array and sets i to 7. | The producer fills the empty slot with 7. The controller replies to the waiting reader. |
| After | The old reference still reads 2. The new reference reads 7 from `[4,7,6,1]`. | The same reference now reads 7. The slot has received its sole definition. |

The immutable update produces two array values. Sharing storage or a compiler optimization may avoid copying unchanged elements while preserving both values. The I-structure example uses one array throughout. A reader that needs several of its elements must obtain a value for each one. [VAL array construction and element-wise mapping](../information_e0b6d771e85a/index.en.md)
