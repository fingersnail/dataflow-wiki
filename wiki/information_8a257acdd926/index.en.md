---
kb_id: information_8a257acdd926
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:15:00Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:48:35Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1145/2063384.2063431
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Data movement in blocked DGEMM

Double-precision general matrix multiplication (DGEMM) performs many multiply-accumulates on the same inputs. Giving one workgroup two neighboring output tiles lets them share a panel of A. Splitting the reduction dimension into panels lets the next panel load while the current one computes. An accounting for a small patch of C separates bytes saved from transfers rescheduled. Gao and Dennis discuss blocking and software pipelining on Fermi in *Dataflow Model of Computation*, §5.3, printed pp. 246–254. [Tan et al., §2.2 and Fig. 4 on double buffering](https://doi.org/10.1145/2063384.2063431)

## Two adjacent 2 × 2 output tiles

Compute C=A×B with A of shape 2×4, B of shape 4×4 and no contribution from old C. K is the dimension summed over the columns of A and the rows of B. Its length is four, taken two at a time. Columns 0–1 of C form the left tile L and columns 2–3 form the right tile R. Each round needs one A panel and two B panels, each containing four doubles or 32 bytes. One multiply-accumulate (MAC) adds one product to an output accumulator. A round updates eight outputs twice, for 16 MACs.

![Switch between joint and separate workgroups at the same step. Trace A and B to each C tile and compare bytes crossing the global-memory boundary.](@asset/dgemm-two-tiles/steps.en.html?instance=dgemm-two-tiles)

The table samples the end of each step. Reads and writes count cumulative payload bytes crossing between global memory and on-chip computation. The joint group has one pair of input slots. Separate groups each have a pair, and each slot column describes the matching slots of both groups.

| Step | Slot 0 | Slot 1 | Joint R/W bytes | Separate R/W bytes |
| --- | --- | --- | ---: | ---: |
| Load | First panels ready | — | 96 / 0 | 128 / 0 |
| Overlap | L and R finished | Next panels ready | 192 / 0 | 256 / 0 |
| Swap | Reusable | Feeds L and R | 192 / 0 | 256 / 0 |
| Store | — | — | 192 / 64 | 256 / 64 |

Two rounds give 32 multiply-accumulates or 64 FLOP counting the multiply and add separately. The joint schedule reads 2×12×8=192 bytes and writes 8×8=64 bytes once, totaling 256 bytes or 0.25 FLOP/byte. If independent workgroups compute the tiles and cannot share A through cache, each round duplicates four A elements. That adds 64 bytes over two rounds, totaling 320. These are logical payload bytes, excluding alignment, transaction size, indices and instructions. Adding old C would require another 64-byte read in either schedule.

## Which slot can be overwritten?

In the joint group each input slot holds 12×8=96 bytes. Two slots plus eight double-precision register accumulators require 192+64=256 bytes of on-chip capacity. One slot plus the accumulators needs 160 bytes. Capacity measures space occupied at one time. The table measures cumulative traffic across the global-memory boundary. Slot 1 can take over and slot 0 can be released when every new panel in slot 1 is ready and both L and R have finished reading slot 0. Switching roles transfers no payload, so joint traffic stays at 192/0.

Tan et al. scheduled global loads into registers, stores into shared memory and synchronization on a Tesla C2050. Their native machine-code implementation reached a measured peak of 362 GFLOP/s. Section 5.3 of the manuscript, printed p. 253, Fig. 5.10, also presents this evaluation. The example’s traffic and capacity are hand counts from tile sizes. [Tan et al., measured peak in the abstract and algorithm in §2.2, Fig. 4](https://doi.org/10.1145/2063384.2063431)
