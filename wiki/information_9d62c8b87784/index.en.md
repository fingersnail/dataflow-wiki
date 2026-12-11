---
kb_id: information_9d62c8b87784
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:34:07Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T13:19:58Z'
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

SISAL (Streams and Iteration in a Single Assignment Language) is a functional dataflow language designed for numerical computation. It builds on VAL’s single-assignment and array-construction ideas. Each binding gives a name one value. The program specifies which computations use which values, leaving a compiler free to run independent computations sequentially or in parallel on different machines without a programmer assigning threads. [SISAL 1.2 manual, introduction](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=6) and [VAL language report, §7.5](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf#page=58) In the OSC compiler these dependencies become edges in the intermediate graph IF1. After optimization the compiler generates C. [OSC compiler manual](https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf)

## Generation, collection and loop-carried bindings

Both loops visit indices 1, 2 and 3. Each iteration of the first loop squares its own index. Iteration 3 can produce 9 first, and the loop returns [1,4,9] in index order.

```text
for i in 1,3
  returns array of i*i
end for
```

The second loop starts with s₀=0. Each iteration uses `old s` to read the previous binding and adds the current i.

```text
for initial
  i := 0; s := 0
while i < 3 repeat
  i := old i + 1;
  s := old s + i
returns value of s
end for
```

In iteration 3, `old s` reads s₂=3 and the new binding is s₃=3+3=6. A trace records 1, 3 and 6. The clause `returns value of s` delivers only the final value, 6. [SISAL 1.2 §7.4.1](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=56)

![Choose an unfinished index. The left records completed squares; the right traces the previous sum from one addition to the next.](@asset/sisal-loop-order/steps.en.html?instance=sisal-loop-order)

## What changes in column 3 when the input changes?

The five-item experiment uses j to select an array element A[j]. Reset sets A[1] to the first input and increases each of the next four elements by one. With “Omit j=2” selected, the loop that squares the blue inputs is:

```text
for j in 1,5
  returns array of A[j]*A[j] unless j=2
end for
```

The green row records s at each iteration of a separate loop. The mask filters the square array. The sum still uses all five inputs.

```text
for initial
  j := 0; s := 0
while j < 5 repeat
  j := old j + 1;
  s := old s + A[j]
returns value of s
end for
```

![Experiment: independent map and a loop-carried prefix](@asset/sisal-loop-order/lab.en.html?instance=sisal-loop-order-lab)

Set the first input to 7 and reset to obtain A=[7,8,9,10,11]. At j=1 the square is 7²=49. Omitting j=2 gives the square array [49,81,100,121] with lower bound 1. The green trace reads 7, 15, 24, 34, 45. The clause `returns value of s` delivers the scalar 45. To return the prefix array, change that clause to `returns array of s unless j=0`. Masking the initial binding s₀=0 gives [7,15,24,34,45].

Reset with the default first input of 1 and try j=3 first. Its square contributes 9, while its sum still waits for s₂=3. Omit the first contribution: the first retained source index is 2, so the finished array [4,9,16,25] has indices 2…5. The 9 from source j=3 is its second element, at result index 3. Omit the second contribution instead: [1,9,16,25] starts at 1, and the same 9 now has result index 2. Ellipses mark collection in progress. The array becomes available when the loop returns. [SISAL 1.2 §7.4.2.3.2](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=65)

## Array collection order and lower bound

In the three-square program, the menu choice to omit the second item corresponds to `returns array of i*i unless i=2`. The survivors are 1 from i=1 and 9 from i=3. The first surviving range index is 1, so the resulting array has indices 1 and 2, with 9 at index 2. [SISAL 1.2, §7.4.2.3, ordering, masking and array bounds](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=65)

Masking the first contribution in 1…3 makes 2 the first retained source index. The result has lower bound 2, with 4 and 9 at positions 2 and 3.

A dash in the figure marks a contribution still missing from the teaching collector. The program obtains the result array when the loop returns. The table traces two legal completion orders independently.

| Completion order | After one multiply | After two multiplies | Unmasked return | Return omitting i=2 |
| --- | --- | --- | --- | --- |
| 3→1→2 | [—,—,9] | [1,—,9] | [1,4,9] | [1,9] |
| 2→3→1 | [—,4,—] | [—,4,9] | [1,4,9] | [1,9] |

## How do VAL and SISAL express the same loop?

VAL expresses the same independent squares with construct. Like the parallel SISAL for above, it produces an array indexed from 1 to 3.

```text
forall J in [1,3] construct J*J endall
```

Both VAL’s `forall` and SISAL’s parallel `for` can express these three independent multiplies: each reads only its own index.

The language report proposes a common front end that translates source programs into an intermediate graph, with separate back ends generating code for different machines. The same graph can expose independent squares and the dependence between successive sums. Each back end can schedule that work for its target, so the source loop need not name a thread. [SISAL 1.2, §1](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=6)

## Single assignment, physical storage and task size

Suppose an old array A=[2,5] has two downstream uses. One constructs B with its first element changed to 7; the other later reads A’s first element. They must see B[1]=7 and A[1]=2 respectively. Overwriting the old element while creating B would give the later reader an erroneous 7. Once that read has obtained 2, a compiler that proves no other reference needs the old value may reuse the storage. Single assignment constrains the values a program can observe; the number of physical copies depends on the uses that remain live. The Optimizing SISAL Compiler (OSC) from Lawrence Livermore National Laboratory (LLNL) handles storage decisions and parallelization. [OSC 12.0 manual](https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf)

## What can the compiler choose?

OSC 12.0 translates the source into IF1, an intermediate dataflow graph whose edges record producers and users. It optimizes the graph, plans storage and emits C for the target platform’s compiler. One worker may evaluate the whole range or several may take separate blocks. The useful partition depends on task size and dispatch overhead. The three integer products above illustrate language semantics. [OSC 12.0 compiler manual](https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf) and [VAL array expressions and code mapping](../information_e0b6d771e85a/index.en.md)
