---
kb_id: information_97c6ab84b05b
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 5
  created_at: "2026-12-11T10:22:38.022Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:25:02.997Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Fresh Breeze and funJava

Fresh Breeze represents structured values such as shared arrays as trees of fixed-size memory chunks. Programs refer to filled and frozen chunks by handles. Its language, funJava, is a functional subset of Java suited to compilation into dataflow graphs. Replacing a 5 by a 9 can yield a new array while another reader continues to use the old one. [Dennis and Lim, architecture and memory model](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf)

## Which chunks does one update copy?

Suppose the original root O points to left leaf L and right leaf R, and the element to replace in R is 5. Fresh Breeze uses 128-byte chunks. An update can keep the entire left leaf, copy the right leaf’s other values, write 9 in the selected position and freeze the new leaf R′. A reader holding O can still use the old array. [Dennis and Lim, §3.1, chunk representation and freezing](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=2)

## From one funJava update to two worker tasks

A **codelet** is a block of instructions produced by the compiler. A **task** executes that block once. Section 4 of the paper illustrates compilation with a vector dot product. The array update below is a separate teaching example. It assigns work to two tasks so we can follow their contributions and see when a continuation can publish a new array. [Dennis and Lim, §3.2 on tasks and §4 on dot product](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=2)

The right worker fills and freezes R′, then registers its handle with a sync chunk. The left worker submits the existing handle of L. The sync chunk tracks whether both results have arrived. Let the right worker finish first. R′ now exists, N has yet to be published, and reading through O still returns 5. Receiving L’s handle makes the continuation eligible to run. When it executes, it writes both handles into a new root N, freezes N and publishes its handle. [Dennis and Lim, §5.6, SyncCreate and SyncUpdate](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=5)

```text
Right worker → freeze R′(9) → submit R′ ┐
Left worker  → reuse L      → submit L  ┴→ continuation ready
After the continuation runs and publishes N
  O → L, R(5)
  N → L, R′(9)
```

![Pause after freezing the right leaf. When is the new root published? Drop either root first and check whether L remains reachable.](@asset/fresh-breeze-chunks/trace.en.html?instance=fresh-breeze-chunks)

| Event | Old root O | New root N | Live root edges to L | State after this step |
| --- | --- | --- | --- | --- |
| Read the old array | L, R(5) | — | 1 | Waiting for two handles |
| Freeze R′ and submit its handle | L, R(5) | — | 1 | Received R′(9), awaiting L |
| Submit the handle of L | L, R(5) | — | 1 | L and R′ received, continuation ready |
| Build, freeze and publish N | L, R(5) | L, R′(9) | 2 | Continuation published N |
| Path 1 · drop O first | — | L, R′(9) | 1 | Read 9 through N |
| Path 2 · drop N first | L, R(5) | — | 1 | Read 5 through O |
| Both paths · drop the last root | — | — | 0 | All three leaves unreachable |

Both drop paths start with O and N live. The table counts **direct edges from live roots to L**. Moving from the original version to both versions, then to one and finally none, gives 1 → 2 → 1 → 0. Temporary handles held during task synchronization can also contribute to hardware reference counts. Assume those temporary references have been released after N is published and there are no other readers.

## Who reclaims the leaves?

In the design proposed by Dennis and Lim, **memory unit hardware** maintains a reference count for each chunk. Suppose O is dropped first. Its count reaches zero when the last handle to O is released. The hardware marks O free and decrements the counts of its children L and R. R can now be reclaimed. N still holds L. Dropping N first instead releases R′, while O can still be used to read 5 from R. [Dennis and Lim, §5.4, reference counting and reclamation](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=5)

In a stream, a producer can use a sync chunk to pass the handle of a completed chunk to a consumer task. The consumer’s handle keeps the chunk readable while the producer prepares the next one. Synchronization determines when the consumer can run. The lifetime of the handle determines how long the data must remain available. [Dennis and Lim, §3.2, producer–consumer synchronization](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=2)

## Tree height, version lifetime and live storage

### Which path determines update cost?

Any task holding a handle can continue reading a frozen shared chunk. Replacing one leaf also changes its parent’s child handle, and that change propagates to the root. Subtrees outside that path retain their identity and one allocation serves both versions. In a teaching model with a full binary tree and d edges from root to leaf, an update copies d+1 chunks. This differs from copying every element. A real 128-byte chunk can hold multiple items or handles, so its representation determines actual fan-out and depth. [Dennis and Lim, §3.1](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=2)

### Sharing saves space and can delay reclamation

A slow consumer retaining an old root keeps the old path live independently of whether the producer of the new root has finished. A memory unit releasing a parent can decrement counts on its child handles. A shared subtree becomes reclaimable only after its last incoming reference disappears. The experiment traverses both roots and counts the union and intersection by object identity. These are stable reachability observations. They exclude transient register handles and do not measure reference-count traffic. Versioning lets concurrent readers retain old values at the cost of path copying and reference maintenance. [Same paper, §5.4](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=5)

![Copy a path and count the chunks shared by two roots](@asset/fresh-breeze-chunks/experiment.en.html?instance=fresh-breeze-chunks-lab)

Without scripts: A depth-two tree starts with 7 chunks and copies 3. Two roots reach 10 distinct chunks, sharing 4. Dropping either root leaves 7; dropping the last leaves 0.
