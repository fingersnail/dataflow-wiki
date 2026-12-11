---
kb_id: information_fb15c8895d07
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:26:21Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:23:16Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.sable.mcgill.ca/~hendren/goodpubs.html
    - https://www.sable.mcgill.ca/~hendren/ftp/ying/pact96.ps.gz
  related: ["information_5bb3e31e1f33"]
  derived_from: []
  supersedes: []
---

# The EARTH-C Compiler

The EARTH-C compiler translates C and its parallel extensions into lower-level Threaded-C. It analyzes statement dependences, partitions code into threads that can run sequentially once started, and generates transfers and synchronization for dependences crossing thread boundaries. The EARTH runtime can then schedule ready threads. [Hendren et al., *Compiling C for the EARTH Multithreaded Architecture*, authors’ publication list](https://www.sable.mcgill.ca/~hendren/goodpubs.html)

## How dependence analysis sets thread boundaries

Two source calls are only the starting point for analysis. The compiler needs the locations they read or write, including whether pointer arguments can designate one object. Two computations reading the same value can overlap. If F updates a location G subsequently reads, a flow dependence connects F to G. Retaining order when disjointness is unproved preserves the original meaning but can forgo parallelism. [EARTH compiler paper](https://www.sable.mcgill.ca/~hendren/ftp/ying/pact96.ps.gz)

## Inter-thread delivery and intra-thread sequencing

The teaching partition assigns u, v and the join state to one invocation. Each producer writes one slot and satisfies one dependence. A zero count makes J eligible for runtime selection. Work kept within a single thread can pass temporaries locally. Splitting independent work can shorten its critical path but requires publication and synchronization. A useful partition weighs those costs against the work that can overlap.

![Partition threads with an interfering write](@asset/earthc-thread-join/lab.en.html?instance=earthc-thread-join-lab)

Start from 2. Independent G can produce 4 first; F yields 5 and J returns 1. With aliasing, F stores 5, so G must read 5 and produce 10. J returns −5. Reusing the independent schedule could change the result.

## Which threads must the subtraction wait for?

```c
int combine(int a, int b) {
    int u = f(a);
    int v = g(b);
    return u - v;
}
```

Assume f and g are pure, noninterfering functions with no shared mutable state. For this invocation their return values are 9 and 5. One possible teaching partition assigns the calls to F and G and the subtraction to J. On activation, J receives two result slots and a synchronization count initialized to two. Each producer delivers its result to the designated slot before reporting the dependence satisfied. This example illustrates a legal partition rather than reporting the compiler’s output at a specific optimization level. [Original paper on thread partitioning and code generation](https://www.sable.mcgill.ca/~hendren/ftp/ying/pact96.ps.gz)

![F and G write distinct slots for J and each notify after the write. A zero count makes J eligible for scheduling.](@asset/earthc-thread-join/graph.en.svg)

![Return G and F in that order and inspect J’s slots and synchronization count before the subtraction.](@asset/earthc-thread-join/steps.en.html?instance=earthc-thread-join)

| Action | u | v | J events needed | Return value |
| --- | --- | --- | --- | --- |
| Create an activation | — | — | 2 | — |
| G returns first | — | 5 | 1 | — |
| F returns next | 9 | 5 | 0 | — |
| Schedule J | 9 | 5 | 0 | 4 |

If F finishes first, its notification only takes the count from two to one. J still waits. If g reads a shared location that f has just written, there is an additional F-to-G dependence. Running the same parallel graph could then change program behavior. Establishing noninterference is what permits the two calls to be separated here.

## What is decided at compile time and what happens at runtime?

EARTH-McCAT constructs a structured intermediate representation and analyzes scalar, pointer and array dependences. It identifies and restructures parallel loops or statements, partitions the code into threads, and emits Threaded-C. The compiler chooses where cross-thread values and notifications are required. Turning every arithmetic operation into a separate thread would introduce synchronization overhead. On EARTH-MANNA, the synchronization unit handles notifications and ready threads enter a ready queue. An execution unit must acquire a thread before executing its sequential instructions. [Hendren et al., 1997 journal article listing](https://www.sable.mcgill.ca/~hendren/goodpubs.html)

[The EARTH runtime](../information_5bb3e31e1f33/index.en.md) follows a cross-node notification through the synchronization and execution units.
