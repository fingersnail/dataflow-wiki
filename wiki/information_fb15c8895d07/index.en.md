---
kb_id: information_fb15c8895d07
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:26:21Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:35:23Z'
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

The teaching partition assigns u, v and the join state to one call to `combine`. Each producer writes one slot and satisfies one dependence. A zero count makes J eligible for runtime selection. Work kept within a single thread can pass temporaries locally. Splitting independent work can shorten its critical path but requires publication and synchronization. A useful partition weighs those costs against the work that can overlap.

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

Assume f and g are pure, noninterfering functions with no shared mutable state. For this invocation their return values are 9 and 5. One possible teaching partition assigns the calls to F and G and the subtraction to J. Each call to `combine` has its own slots for u and v and its own synchronization count for J, initially two. F writes u and G writes v. Each write notifies J in that same call. Figure 10(c) shows how generated Threaded-C represents these two destinations: `ret_parm` points to the location for a return value, and `rsync_parm` points to the caller’s synchronization slot to notify. The partition above is a worked example. [Hendren et al., PACT 1996, Fig. 10(c) and accompanying text](https://www.sable.mcgill.ca/~hendren/ftp/ying/pact96.ps.gz)

![F and G write distinct slots for J and each notify after the write. A zero count makes J eligible for scheduling.](@asset/earthc-thread-join/graph.en.svg)

![Return G and F in that order and inspect J’s slots and synchronization count before the subtraction.](@asset/earthc-thread-join/steps.en.html?instance=earthc-thread-join)

| Action | u | v | J events needed | Return value |
| --- | --- | --- | --- | --- |
| Start one call to combine | — | — | 2 | — |
| G returns first | — | 5 | 1 | — |
| F returns next | 9 | 5 | 0 | — |
| Schedule J | 9 | 5 | 0 | 4 |

If F finishes first, its notification only takes the count from two to one. J still waits. If g reads a shared location that f has just written, there is an additional F-to-G dependence. Running the same parallel graph could then change program behavior. Establishing noninterference is what permits the two calls to be separated here.

## What is decided at compile time and what happens at runtime?

Figure 7 traces three phases of EARTH-McCAT. The compiler simplifies the input and analyzes dependences, identifies and transforms parallel loops, then partitions the dependence graph into threads and emits Threaded-C. Its choice of thread boundaries determines where values and notifications must cross between threads. [Hendren et al., PACT 1996, Fig. 7](https://www.sable.mcgill.ca/~hendren/ftp/ying/pact96.ps.gz)

On EARTH-MANNA, the synchronization unit processes notifications and places a ready thread’s identifier in the ready queue. The execution unit takes that identifier from the queue and runs the thread to completion. In the example, the second notification makes J ready. The return value 4 appears only after the execution unit runs J’s subtraction. [Hendren et al., PACT 1996, §3.1 and Fig. 8](https://www.sable.mcgill.ca/~hendren/ftp/ying/pact96.ps.gz)

[The EARTH runtime](../information_5bb3e31e1f33/index.en.md) follows a cross-node notification through the synchronization and execution units.
