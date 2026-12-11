---
kb_id: information_3d1ca20a6d0f
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:37:11Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:31:50Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf
    - https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf
  related: ["information_779ac944907a","information_f3de81e4ae38"]
  derived_from: []
  supersedes: []
---

# Id and the translation of dataflow programs

An Id Nouveau program can hold an array reference before its elements have values. A read of an empty I-structure element can register a reader. When a producer fills the element, the reader receives the value. An addition that needs that value waits while other nodes with available inputs can proceed. [Traub, §2.3](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=16). [Arvind, Nikhil and Pingali on I-structures](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf)

## Non-strict evaluation and local operand requirements

A function can receive an array reference while element producers and consumers proceed independently. Once the loop index is known it can request that element. An empty slot records the read destination. Other elements may be defined before the requested one. Integer addition requires two actual numbers: this iteration’s incoming sum and the reply to its read. The program cannot branch on slot occupancy. The storage controller checks occupancy to reply immediately or defer the request. [I-structures, section 5](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19)

## Iteration context, feedback and exit value

Generalize the length to n. Iterations share code, but the read, the addition input and the next iteration’s entry have distinct destinations. Feedback carries the new sum. When i exceeds the bound, the exit takes the current sum and requests no further element. This single activation issues one read at a time; a compiler can choose another schedule if it preserves dependencies and return destinations. If the requested element stays undefined, defining every other slot cannot produce a return value. An empty array instead exits immediately with the initial sum. [Traub, Id Nouveau loops and compilation](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=20)

![Experiment: which element wakes which iteration?](@asset/id-array-loop/lab.en.html?instance=id-array-loop-lab)

For n=2, read element 1, then define element 2 as −3. The read still waits on 1 and the sum is 0. Defining element 1 as 7 delivers a reply; the sum remains 0 until consumption changes it to 7. Reading the already present element 2 immediately returns −3. Consume it to return 4. Even rewriting a defined slot with the same value is rejected. With n=0 the entry returns 0 immediately.

## Which edges come from the loop?

This short example uses the indexing and `new` bindings illustrated on pp. 19–20 of Traub's report. Assume an array with positions 1 and 2, each defined once. `new s` binds the next iteration's sum. The s on its right denotes the current iteration's input. Entry supplies i=1 and s=0, and `return s` takes the final sum on exit. [Id Nouveau loop syntax and bindings](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=20)

```text
def sum_two a =
  let i = 1;
      s = 0
  in
    while i <= 2 do
      new s = s + a[i];
      new i = i + 1
    return s;
```

The compiler builds a test, switches, a fetch, an addition and backedges. The index feeds the condition and address calculation. The descriptor and i determine which array element to fetch. The true branch sends s to the left add port, and the read result targets the right port. The sum and i+1 travel on separate backedges. The false branch routes s to the exit. Incrementing the index requires only i, but the next addition requires the preceding sum. This operand graph also needs predicate, constant and tag handling in a machine translation. [TR-370, §7.4](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=80)

![Solid arrows lead from i and s to the test, read and add. Dashed arrows carry the new index and sum back. A false test returns s.](@asset/id-array-loop/graph.en.svg)

![Trace the L/0 array request to a waiting add, then follow the partial sum into L/1.](@asset/id-array-loop/steps.en.html?instance=id-array-loop)

| Event | Read or write | Add destination | Partial sum |
| --- | --- | --- | --- |
| Bind the array and seed | a | L/0.L | 0 |
| Register the reader | read a[1] | L/0.R | 0 + ? |
| Producer stores 4 | a[1] ← 4 | L/0.R | 0 + 4 = 4 |
| Read 3 in the next iteration | read a[2] | L/1.R | 4 + 3 = 7 |
| Exit and return | — | Caller | 7 |

## How does a late value find its addition?

L/0 denotes iteration zero of loop context L. Suffixes L and R name the left and right add ports. When iteration zero reads a[1], the element is empty. The request carries a return destination that memory can retain. A producer stores 4, which delivers the reply to L/0's right port. The next iteration receives the resulting 4 on its left and the 3 from full element a[2] on its right, producing 7. Even if the index calculation finishes early, the partial-sum dependence still applies. [Deferred reads in an I-structure](../information_779ac944907a/index.en.md)

The language defines the iteration bindings and the single definition of each array element. The compiler chooses graph destinations and identifies values carried around the loop. The machine matches operands by dynamic tag and port, and handles the wait on an empty element. The figure gives one hand-checkable execution in which the sum progresses from 0 to 4 to 7. [Loop tags and invocation contexts](../information_f3de81e4ae38/index.en.md)
