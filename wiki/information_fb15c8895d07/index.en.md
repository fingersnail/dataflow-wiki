---
kb_id: information_fb15c8895d07
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:26:21Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:40:42Z'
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

EARTH-McCAT constructs a structured intermediate representation and analyzes scalar, pointer and array dependences. It identifies and restructures parallel loops or statements, partitions the code into threads, and emits Threaded-C. The compiler chooses where cross-thread values and notifications are required. Turning every arithmetic operation into a separate thread would introduce synchronization overhead. On EARTH-MANNA, the synchronization unit handles notifications and ready threads enter a ready queue. An execution unit must acquire a thread before executing its sequential instructions. See Gao and Dennis, *Dataflow Model of Computation*, manuscript §§2.2.4–2.2.6, Figs. 2.9 and 2.15, for the compiler phases and target platform. [Hendren et al., 1997 journal article listing](https://www.sable.mcgill.ca/~hendren/goodpubs.html)

[The EARTH runtime](../information_5bb3e31e1f33/index.en.md) follows a cross-node notification through the synchronization and execution units.
