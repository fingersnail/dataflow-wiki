---
kb_id: information_779ac944907a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:22:56Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:22:56Z'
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

An I-structure allows incremental construction. A producer allocates empty elements, shares a reference, and defines each element once. A consumer can request an element before it is filled. The system defers that read and sends the value to its requester when the write occurs. Other indices can be filled or read independently. [Arvind, Nikhil and Pingali, *I-structures: Data Structures for Parallel Computing*](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf)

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

When the producer writes 7 to i, the system retains 7 and issues a copy to each waiting destination. The diagram groups the write and the dispatch of replies. Their delivery order does not affect the value read. A later reader C also obtains 7. Defining i a second time violates the single-assignment rule. Testing whether it is full to decide program output would expose arrival timing. Single assignment and deferred reads let many consumers depend on the same definition. [Original I-structures paper](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf)

## How does this differ from constructing a new array value for each update?

Consider a length-four array and an update at i. A naive immutable update can allocate a new array, copy the other three elements and place 7 at i, leaving the old array intact. Sharing or compiler optimization can reduce this copying. I-structure readers already refer to the same partially filled object. The producer supplies i’s first definition, and cannot use that operation to replace an existing definition with a new version. A reader that needs every element still has to wait for the last required element. [VAL array construction and element-wise mapping](../information_e0b6d771e85a/index.en.md)
