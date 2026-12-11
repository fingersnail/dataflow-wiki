---
kb_id: information_e772171c7efe
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:21:56.913Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:24:18.989Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=13
    - https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Cyclops64, TiNy Threads and MAGMA

IBM Cyclops64 (C64) supplies hardware thread units that execute instructions. TiNy Threads (TNT) manages the mapping of software threads to those units. MAGMA (Memory Adaptive Multithreaded Architecture) is a program execution model that lets a program specify which arguments a task needs and where its input block must reside before execution. A sum task can have permission to start while its data are still in transit. [Del Cuvillo, dissertation, chapters 5 and 6](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=60)

## When does a sum task occupy a thread unit?

Suppose off-chip dynamic RAM (DRAM) holds a source array `[3,5]` and a separate destination `out`. Part of the on-chip static RAM (SRAM) serves as a local scratchpad. This example requires a copy of the array in that scratchpad and an independent control signal. After the transfer, the runtime fills the task’s argument slot with the address of the local copy. The task becomes runnable once its argument and control dependencies are satisfied and the required block is local. [Del Cuvillo, §6.1.3, block transfer and local pointer](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=69)

```text
Source array in off-chip DRAM
  ↓ via controller and on-chip network
Block in SRAM → local pointer ┐
Independent control signal ───┴→ MAGMA task ready
  ↓ TNT virtual thread gets a hardware unit
One C64 processor
  ├ T0 reads local inputs and adds
  ├ T1 is the other thread unit
  └ T0 and T1 share one floating-point unit
```

T0 designates an available unit in this example. The runnable task can wait for dispatch. Once dispatched, the compute thread runs on T0 and follows its argument pointer to read the two integers. Addition produces a local sum. A subsequent copy delivers it to off-chip `out`. [Del Cuvillo, §§5.2.2–5.2.3, virtual threads and scheduling](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=57)

![Change the order of the block and signal. When does the task occupy a thread unit, and when is out written?](@asset/c64-tile-percolation/trace.en.html?instance=c64-tile-percolation)

| Event | Off-chip source | Local input | Sum task state | Local sum | Off-chip out |
| --- | --- | --- | --- | --- | --- |
| Common start · create sum task | [3,5] | — | Waiting for block and signal | — | — |
| Path 1 · stage the block first | [3,5] | [3,5] | Waiting for signal | — | — |
| Path 2 · deliver the signal first | [3,5] | — | Waiting for local block | — | — |
| Join · satisfy the other condition | [3,5] | [3,5] | Runnable, awaiting dispatch | — | — |
| Dispatch to available T0 | [3,5] | [3,5] | T0 reads 3 and 5 | — | — |
| Add on T0 | [3,5] | [3,5] | Local sum ready | 8 | — |
| Copy the result to out | [3,5] | [3,5] | Write-back complete | 8 | 8 |

Choose either path from the common start, then continue from the join. Both paths preserve the off-chip source array. A dash means the location has no valid value yet.

## Which configuration produced the simulation results?

**The 2005 TNT paper.** Del Cuvillo and colleagues describe 75 processors per chip in §2 and Figure 2. Two thread units per processor give 150 in total. Section 5.2 and Table 1 identify the evaluation platform. The C and Fortran compilers were ported from GCC 3.2.3, and the binaries ran on the FAST simulator. The reported timings are simulation estimates for that configuration. [Architecture and Fig. 2](https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf#page=2) · [Compiler in §5.2](https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf#page=4) · [Simulation parameters in Table 1](https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf#page=5)

**Del Cuvillo’s dissertation.** Section 3.3 and Figure 3.3 describe 80 processors with two thread units each, giving 160 thread units. Chapter 7 identifies the experimental platform as Cyclops-64 toolset 2.4 with C64 GCC 4.1 and FAST. Its results should be read as estimates for that simulation environment. The sum example above tracks values and event order. [Chip layout in Fig. 3.3](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=30) · [Chapter 7 experimental platform, printed p. 85](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=98)

## Thread placement and data placement must both be usable

### What does a software thread supply to hardware?

A C64 thread unit holds registers and fetches instructions in order. TNT maps a virtual thread’s entry, arguments and state to an available execution context. Once free, the unit can take another job. MAGMA expresses conditions for starting a computation above that layer. Satisfied dependencies mean that required information has been produced. A pointer to an off-chip array alone does not place its contents in the required local memory. Block synchronization can allocate temporary space, transfer the block and fill the argument with its local address. A later dispatch can buy local accesses for an entire loop. [Del Cuvillo, chapters 5–6](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=69)

### How many scans can one transfer serve?

This model repeatedly scans a read-only array in a fixed order and keeps a running sum. One contiguous tile fits at a time. Loading another replaces it, and the last tile remains resident. If the whole array fits, subsequent scans reuse it. Otherwise each return to the first tile requires another load. Each integer occupies four bytes; the counter covers input traffic only, excluding signals and final scalar output. Interchanging the loops to finish all uses of one tile before replacing it can reduce traffic if no intervening scan writes the source. The byte count does not predict FAST cycles.

![Vary scratchpad capacity and block reuse](@asset/c64-tile-percolation/experiment.en.html?instance=c64-tile-percolation-lab)

Without scripts: Three scans of 1,2,3,4 sum to 30. A four-word scratchpad transfers 16 B once. Two words require two tile loads each scan, or 48 B total, with the same input order.
