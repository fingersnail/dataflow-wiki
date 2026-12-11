---
kb_id: information_e0b6d771e85a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:21:25Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:21:25Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf
    - https://link.springer.com/book/10.1007/978-1-4615-3988-9
  related: []
  derived_from: []
  supersedes: []
---

# VAL and Array Computation

VAL (Value-Oriented Algorithmic Language) defines values through expressions. A `forall` expression can compute one element for each index and construct a new array from those elements. Independent index computations may overlap while the indices still determine the positions in the resulting array. [Ackerman and Dennis, *VAL — A Value-Oriented Algorithmic Language*, forall blocks, printed pp. 56–58](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf)

## How many independent pieces of work does one array contain?

This integer array expression uses an inclusive index range. Its `construct` part produces one result for each of the three J values. Together they form an array indexed from 1 to 3.

```text
forall J in [1, 3]
    construct J*J
endall
```

The dependency graph has three paths: `J=1 → 1×1 → slot 1`, `J=2 → 2×2 → slot 2` and `J=3 → 3×3 → slot 3`. No multiplication takes another multiplication’s result as input. A blank slot in the diagram means the element is still outstanding. Run the third path before the first and locate 9 in the final array.

![Change the order of the three squares and check where index 3 receives 9.](@asset/val-array-indices/steps.en.html?instance=val-array-indices)

| Action | [1] | [2] | [3] |
| --- | --- | --- | --- |
| Domain 1…3 | — | — | — |
| Evaluate J=3 first | — | — | 9 |
| Evaluate J=1 next | 1 | — | 9 |
| Array complete | 1 | 4 | 9 |
| Evaluate J=1 first | 1 | — | — |
| Evaluate J=2 next | 1 | 4 | — |

## How could a compiler map this construction?

In a direct mapping an index generator supplies J, a multiply actor produces its square, and an array constructor collects the result by index. If the downstream block needs only an ordered traversal of the elements, a compiler can arrange ordered production and carry 1, 4 and 9 successively on one arc. Out-of-order completion instead requires preserving indices or restoring order before delivery to a consumer that assumes an ordered stream. Gao and Dennis distinguish array values, separate arcs for elements, and time-multiplexed elements on one arc in *Dataflow Model of Computation*, manuscript §1.2.4.3, Fig. 1.16. [Gao’s code mapping for dataflow software pipelining](https://link.springer.com/book/10.1007/978-1-4615-3988-9)

The independence in this example is at element granularity. One multiplier can execute the three products in turn. Simultaneous multiplication requires enough units. An expression that consumes a previous element introduces a cross-index dependency and must wait for that value. VAL defines the result array, while the mapping and execution resources determine the degree of overlap.
