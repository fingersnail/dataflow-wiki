---
kb_id: information_d29d074116b4
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:14:35Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:14:35Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf
  related: ["information_110200e78324","information_fee78f936173","information_71909be1c8e5","information_dcaa735f7e61"]
  derived_from: []
  supersedes: []
---

# Buffets and Data Reuse

A buffet is a buffer that accepts sequential fills and supports reads by position relative to its head. A consumer can read an element repeatedly and explicitly release a prefix after its last use. Pellauer and colleagues proposed this interface to decouple data movement from computation. [Buffets, ASPLOS 2019, §3](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf)

## Two neighboring windows

For a width-three sliding sum over 2, 5, 1, 4, 8, the first two results are 8 and 10. Both windows use 5 and 1. Popping every value on a FIFO read would require storing those two values elsewhere. A buffet lets the consumer read them again in place.

Fill four slots with 2, 5, 1 and 4. Read(0), Read(1) and Read(2) supply the first sum. All four entries remain live and the producer has zero free-slot credits. The consumer could inspect the same window again to find its maximum of 5, or issue Shrink(1) once it has finished with 2.

![Physical slots run left to right. Compare a read alone with a read followed by release. Change the pending fill and find the value it replaces.](@asset/buffet-ring/trace.en.html?instance=buffet-ring)

## Physical slots and logical indices

Let h denote the head, n the occupancy and C the capacity. Logical indices start at zero. A circular implementation supports four operations. [Storage paths and Algorithm 1](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf)

| Operation | Position | Effect |
| --- | --- | --- |
| Fill(x) | (h + n) mod C | Wait for space, write x and increment n |
| Read(i) | (h + i) mod C | Wait for i below n and a current value, retain the entry |
| Update(i, x) | (h + i) mod C | Supply the update promised by an earlier read |
| Shrink(k) | k entries from h | Advance h by k, reduce n by k and return k credits |

After Shrink(1), h advances from 0 to 1 and n falls from 4 to 3. The next fill uses (1 + 3) mod 4 = 0. Physical order becomes 8, 5, 1, 4 but logical order is 5, 1, 4, 8. Read(0) now yields 5. Replacing 8 with 6 changes the third sum from 13 to 11 and leaves the first two unchanged.

## Knowing the last use

A read can declare a forthcoming update. Further reads of that slot must then wait for the new value, protecting a partial sum from stale reads. The slot still occupies space. The consumer must finish operations on old indices before releasing them. Releasing two entries too soon loses the 5 needed by the second window.

[Buffer allocation](../information_110200e78324/index.en.md) determines how much fits. A reuse schedule determines when space can be returned. [Row-stationary mapping in Eyeriss](../information_fee78f936173/index.en.md) also exploits overlapping windows. For each input one can count uses, transfers from the next memory level and time in local storage separately.
