---
kb_id: information_8a257acdd926
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 6
  created_at: '2026-12-11T10:15:00Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T17:52:49Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1145/2063384.2063431
    - https://web.archive.org/web/20240728193123id_/https://tanniu.github.io/files/paper5.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Data movement in blocked DGEMM

Double-precision general matrix multiplication (DGEMM) updates C←αAB+βC. A, B and C have shapes M×K, K×N and M×N; each double occupies eight bytes. Here α=1 and β=0, so no old C is loaded. Two rounds along K bring panels from global memory into shared storage for neighboring outputs, then write results to global memory. Byte counts below measure useful payload at this boundary. Changing only β to 1 reads the eight old entries of the two 2×2 output tiles once each. Both groupings gain 8×8=64 B of reads and still write 64 B of results. [Tan et al., §4.2](https://web.archive.org/web/20240728193123id_/https://tanniu.github.io/files/paper5.pdf#page=7)

Double-precision general matrix multiplication (DGEMM) performs many multiply-accumulates on the same inputs. Giving one workgroup two neighboring output tiles lets them share a panel of A. Splitting the reduction dimension into panels lets the next panel load while the current one computes. Tan et al. show two ways to overlap movement with computation. Algorithm 2 prefetches the next input block into registers. Algorithm 3 divides shared memory into halves so threads can load one half while computing from the other. [Fig. 4, Algorithm 2, PDF p. 5](https://web.archive.org/web/20240728193123id_/https://tanniu.github.io/files/paper5.pdf#page=5) · [Fig. 8, Algorithm 3, PDF p. 7](https://web.archive.org/web/20240728193123id_/https://tanniu.github.io/files/paper5.pdf#page=7)

## How one A panel crosses the global-memory boundary once

A has two rows. Each round takes two columns of A, so its panel holds 2×2 doubles, or 32 bytes. Each B panel takes two rows and two output columns, also 32 bytes. Left and right outputs use different B panels but the same A panel. Three panels enter the joint group and A fans out within shared memory. Two groups without shared reuse fetch A twice. The next panels can fill the other half of shared memory. Swapping roles requires all new data to arrive and both consumers to finish with the old half. [Tan et al., Fig. 8 on shared-memory synchronization; illustrative sizes](https://web.archive.org/web/20240728193123id_/https://tanniu.github.io/files/paper5.pdf#page=7)

In round 0, follow the same panel A₀ to the two register accumulators.

Cᴸ += A₀ × B₀L  
Cᴿ += A₀ × B₀R

![Follow A’s two outgoing edges. Which consumer still needs the old slot?](@asset/dgemm-two-tiles/one-panel-two-outputs.en.svg)

Algorithm 2 prefetches into registers. Algorithm 3 alternates two halves of shared memory and synchronizes before swapping roles. The 32 multiply-adds here count as 64 FLOP; joint and separate groups read 192 and 256 B respectively and both write 64 B. Bus transactions also depend on alignment, coalescing and transaction granularity. [Tan et al., Fig. 8](https://web.archive.org/web/20240728193123id_/https://tanniu.github.io/files/paper5.pdf#page=7)

## Two adjacent 2 × 2 output tiles

Compute C=A×B with A of shape 2×4, B of shape 4×4 and no contribution from old C. K is the dimension summed over the columns of A and the rows of B. Its length is four, taken two at a time. Columns 0–1 of C form the left tile L and columns 2–3 form the right tile R. Each round needs one A panel and two B panels, each containing four doubles or 32 bytes. One multiply-accumulate (MAC) adds one product to an output accumulator. A round updates eight outputs twice, for 16 MACs.

![Switch between joint and separate workgroups at the same step. Trace A and B to each C tile and compare bytes crossing the global-memory boundary.](@asset/dgemm-two-tiles/steps.en.html?instance=dgemm-two-tiles)

To inspect separate groups, open “Read the values and reasoning” in the figure and choose entries marked “Separate” for overlap, swap and store. The table samples the end of each step. Reads and writes count cumulative payload bytes crossing between global memory and on-chip computation. The joint group has one pair of input slots. Separate groups each have a pair, and each slot column describes the matching slots of both groups.

Each group releases its own slot 0 after its consumer finishes k₀ and its slot 1 holds all k₁ inputs. The swap view shows both groups after their respective barriers. Fetching the same A panel twice adds 32 B per round, or 64 B over two rounds.

| Step | Slot 0 | Slot 1 | Joint R/W bytes | Separate R/W bytes |
| --- | --- | --- | ---: | ---: |
| Load | First panels ready | — | 96 / 0 | 128 / 0 |
| Overlap | L and R finished | Next panels ready | 192 / 0 | 256 / 0 |
| Swap | Reusable | Feeds L and R | 192 / 0 | 256 / 0 |
| Store | — | — | 192 / 64 | 256 / 64 |

Two rounds give 32 multiply-accumulates or 64 FLOP counting the multiply and add separately. The joint schedule reads 2×12×8=192 bytes and writes 8×8=64 bytes once, totaling 256 bytes or 0.25 FLOP/byte. If independent workgroups compute the tiles and cannot share A through cache, each round duplicates four A elements. Over two rounds the separate groups read 256 bytes and write 64 bytes, totaling 320 bytes. These are logical payload bytes, excluding alignment, transaction size, indices and instructions. Adding old C would require another 64-byte read in either schedule.

## Which slot can be overwritten?

In the joint group each input slot holds 12×8=96 bytes. Two slots plus eight double-precision register accumulators require 192+64=256 bytes of on-chip capacity. One slot plus the accumulators needs 160 bytes. Capacity measures space occupied at one time. The table measures cumulative traffic across the global-memory boundary. Slot 1 can take over and slot 0 can be released when every new panel in slot 1 is ready and both L and R have finished reading slot 0. Algorithm 2 holds the next panels in registers nrA and nrB until computation on the current panels finishes, then stores them into shared memory. Algorithm 3 splits each shared buffer for A and B in half. Lines 6–7 fill the second half, and lines 8–12 compute from the first. The block barrier at line 13 lets all threads finish those accesses before they overwrite the first half and compute from the second. Line 21 synchronizes the block before the loop repeats. In the teaching example, exchanging roles transfers no payload. At the swap, joint traffic stays at 192/0 bytes and separate traffic stays at 256/0 bytes. [Tan et al., §4.2, Fig. 8, Algorithm 3, synchronization at lines 13 and 21](https://web.archive.org/web/20240728193123id_/https://tanniu.github.io/files/paper5.pdf#page=7)

The authors measured a peak of **362 GFLOP/s** for their native machine-code DGEMM on a Tesla C2050. This measured implementation also uses optimizations beyond double buffering. The tile sizes above determine the byte counts independently. [Tan et al., abstract](https://web.archive.org/web/20240728193123id_/https://tanniu.github.io/files/paper5.pdf#page=1) · [§5.1, Fig. 10](https://web.archive.org/web/20240728193123id_/https://tanniu.github.io/files/paper5.pdf#page=9)

## From panel traffic to arithmetic intensity

General DGEMM computes C←αAB+βC. With β=0 and a complete overwrite, accumulators may start at zero. With β=1 the old C must be read. Join g adjacent 2×2 output tiles horizontally with K=4. Each of two rounds has a 32-byte A panel and g B panels of 32 bytes each. A joint group fetches A twice in total. Separate groups without cache sharing fetch it 2g times. Each added output tile still stores four doubles.

### Useful payload versus physical bus traffic

Counting one multiply and one add per MAC gives 32g FLOP for the matrix product. Divide by useful bytes crossing the global-memory boundary for arithmetic intensity under that convention. Counting β scaling or other epilogue arithmetic requires a different numerator. Alignment, cache hits and transaction granularity can change measured bus bytes. Joining another tile amortizes A traffic but also needs four more accumulators and its B panels.

### Vary the horizontal tile count and old-C reads

Both schedules store the same C. Compare global reads and writes for two rounds and peak two-slot storage for a joint group. Old C loads directly into the accumulators.

At the joint swap, follow ownership by K panel. Slot 1 has received k₁ and both consumers have finished k₀ in slot 0. Slot 0 can now be reused. With β=1 the old C travels into the accumulator. The result travels back to C. Count each direction at the global-memory boundary.

![Vary the horizontal tile count and old-C reads](@asset/dgemm-two-tiles/lab.en.html?instance=experiment)

| Adjacent tiles | β | Joint reads (bytes) | Separate reads (bytes) | Stores (bytes) | Two slots + accumulators (bytes) |
| --- | --- | --- | --- | --- | --- |
| 2 | 0 | 192 | 256 | 64 | 256 |
| 2 | 1 | 256 | 320 | 64 | 256 |
| 3 | 0 | 256 | 384 | 96 | 352 |

[Standalone comparison table](index.en.html)
