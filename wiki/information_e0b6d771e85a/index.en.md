---
kb_id: information_e0b6d771e85a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:21:25Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T11:52:33Z'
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

![Choose which square finishes first. Compare the indexed collector with a consumer that takes values in index order.](@asset/val-array-indices/steps.en.html?instance=val-array-indices)

| Completion (J, value) | Array slots [1,2,3] | Held for reordering | Values delivered in order |
| --- | --- | --- | --- |
| Both paths start empty | [—,—,—] | ∅ | ∅ |
| 3→1→2: (3,9) | [—,—,9] | (3,9) | ∅ |
| then (1,1) | [1,—,9] | (3,9) | 1 |
| then (2,4) | [1,4,9] | ∅ | 1,4,9 |
| 1→2→3: (1,1) | [1,—,—] | ∅ | 1 |
| then (2,4) | [1,4,—] | ∅ | 1,4 |
| then (3,9) | [1,4,9] | ∅ | 1,4,9 |

## How could a compiler map this construction?

In this teaching example the multiplier sends one pair (index, value) at a time on a single channel. An indexed array constructor can place the first pair (3,9) in slot 3 even while slots 1 and 2 are empty. A consumer that treats its first input value as element 1 needs a different interface. Giving it 9 first would assign 9 to the wrong position.

The reorder buffer in the figure tracks the next index due, initially 1. It holds (3,9), forwards 1 when (1,1) arrives, then forwards 4 followed by the saved 9 when (2,4) arrives. The consumer receives only the values 1, 4, 9. A producer constrained to emit in index order can feed that same consumer directly. These are two ways of implementing the indexed result in this example. [Further reading on code mapping for dataflow software pipelining](https://link.springer.com/book/10.1007/978-1-4615-3988-9)

VAL requires the evaluations within one `forall` to be independent. Rounds may read `A[J−1]` from an existing input array A whenever the index is in bounds: another round of this construction does not produce that element. If `R[J]` instead needs `R[J−1]` from the result array R currently being built, that is a recurrence. It must be expressed separately, for example by iteration that carries the preceding result. For independent squares, one multiplier can evaluate all three in sequence. Overlap depends on available execution units. [VAL manual, §7.5, printed pp. 55–58](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf#page=58)
