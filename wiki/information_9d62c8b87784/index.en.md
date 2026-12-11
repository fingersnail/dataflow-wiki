---
kb_id: information_9d62c8b87784
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:34:07Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:29:31Z'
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

## Generation, collection and loop-carried bindings

A parallel for generates an index set, gives each body evaluation local bindings and specifies how to collect its contributions. For an array result the index determines the destination. To record every running sum, a direct iterative loop starts at zero and uses the preceding sum plus the current item. That particular dependency chain constrains execution order. A parallel prefix algorithm requires a different graph that explicitly builds and combines intermediate sums. [SISAL tutorial, section 8](https://kestrel.nmt.edu/~raymond/software/sisal/tutorial/08.Loops.par.html)

## Single assignment, physical storage and task size

Source bindings describe observable values. An implementation can assign disjoint iteration blocks to workers and reuse storage after its last use if live references retain their values. Dispatching each multiply separately incurs task and collection overhead. Grouping adjacent indices reduces dispatches but may distribute work unevenly. The useful grain size depends on the trip count and work per element. The OSC manual documents loop parallelization and memory-management optimizations. [Optimizing SISAL Compiler manual](https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf)

![Experiment: independent map and a loop-carried prefix](@asset/sisal-loop-order/lab.en.html?instance=sisal-loop-order-lab)

For input [1,2,3,4,5], choose J=3 first. Square 3 is 9; prefix 3 is empty. Choose 1 and 2 to get prefix [1,3,—,—,—]. Retry 3 to obtain 3+3=6, then choose 4 and 5. The square array is [1,4,9,16,25] and the prefix array [1,3,6,10,15]. The square obtained at J=3 was already available. The two arrays are results of different programs.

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
