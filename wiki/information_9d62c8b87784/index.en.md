---
kb_id: information_9d62c8b87784
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:34:07Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:34:07Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf
    - https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf
    - https://kestrel.nmt.edu/~raymond/software/sisal/tutorial/08.Loops.par.html
  related: ["information_e0b6d771e85a"]
  derived_from: []
  supersedes: []
---

# SISAL and single-assignment languages

Suppose the third of three squares finishes first. Which value belongs at the start of the array? In SISAL (Streams and Iteration in a Single Assignment Language), the iteration index determines each square's position. The early 9 belongs in position 3. A single assignment binds a name to one value in its scope. Each iteration instantiates its own binding, so the same expression can run many times. [SISAL 1.2 reference manual, §§6.2 and 7.4](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf)

## How do VAL and SISAL express the same loop?

The first expression is VAL. The second is SISAL 1.2. Both produce an array indexed from 1 to 3.

```text
forall J in [1,3] construct J*J endall
```

```text
for i in 1,3
  returns array of i*i
end for
```

VAL's `forall` binds J to one integer per iteration. Its `construct` collects the squares by position. The SISAL range generator supplies one i to each iteration, and `returns array of` tells the collector how to assemble the iteration results. Each multiplication reads only its own index, so a free execution unit could take the third item first. Replace the square with a running sum and the next addition must wait for the previous sum. SISAL can express that dependence with an initial binding in `for initial` and a reference to the preceding binding using `old`. [VAL report, parallel forall](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf). [SISAL parallel loop examples](https://kestrel.nmt.edu/~raymond/software/sisal/tutorial/08.Loops.par.html). [SISAL 1.2, §7.4](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf)

![Compute position 3 first, then fill positions 1 and 2. Follow the index into the result array.](@asset/sisal-loop-order/steps.en.html?instance=sisal-loop-order)

| Event | i = 1 | i = 2 | i = 3 |
| --- | --- | --- | --- |
| Expand the range | — | — | — |
| Finish the third item | — | — | 9 |
| Finish the first item | 1 | — | 9 |
| Collect the array | 1 | 4 | 9 |

## What can the compiler choose?

The language fixes each square and its position. One worker could evaluate all three multiplications in sequence, or two workers could split the range. Giving the second worker index 3 permits the completion order shown here. Starting and coordinating workers costs time, so the extra worker carries no speed guarantee for this small loop. LLNL's OSC 12.0 translates source to IF1 dataflow graphs, optimizes the computations and their storage, emits C and invokes the target compiler. Worker count, partitioning and storage reuse are implementation decisions. The figure is a hand-worked integer trace. [OSC 12.0 compiler manual](https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf). [VAL array expressions and code mapping](../information_e0b6d771e85a/index.en.md)
