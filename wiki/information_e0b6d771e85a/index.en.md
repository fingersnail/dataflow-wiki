---
kb_id: information_e0b6d771e85a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:21:25Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:20:32Z'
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

## Scope, index domains and array values

Bindings associate names with values. A forall index names the index of one evaluation; a constructed array also has an index domain. Subscript selection requires an index inside that domain. Subsequent selections of the same element of an array value must agree. An implementation may reuse storage nobody can observe provided existing references retain their meaning. [VAL report](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf)

## From index parallelism to the storage cost of ordered delivery

Extend the range to 1…5. Complete 5,4,3,2 first. Four result slots can be filled, but the ordered consumer cannot accept a single value. Completing index 1 releases five consecutive values. With n items this order requires holding n−1 early completions. Constraining emission order reduces buffering but a slow early operation can hold up later completions. This bound assumes the single ordered consumer in the experiment.

![Choose indices and observe two collection interfaces](@asset/val-array-indices/lab.en.html?instance=val-array-indices-lab)

Evaluate indices 2 and 4. The array is [—,4,—,16,—] and the output stream is empty. Completing 1 delivers 1 and 4. The saved 16 still waits for index 3.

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
