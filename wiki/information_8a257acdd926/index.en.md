---
kb_id: information_8a257acdd926
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:15:00Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:15:00Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://tanniu.github.io/files/paper5.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Data movement in blocked DGEMM

Double-precision general matrix multiplication (DGEMM) performs many multiply-accumulates on the same inputs. Giving one workgroup two neighboring output tiles lets them share a panel of A. Splitting the reduction dimension into panels lets the next panel load while the current one computes. An accounting for a small patch of C separates bytes saved from transfers rescheduled. Gao and Dennis discuss blocking and software pipelining on Fermi in *Dataflow Model of Computation*, §5.3, printed pp. 246–254. [Tan et al., Fermi DGEMM](https://tanniu.github.io/files/paper5.pdf)

## Two adjacent 2 × 2 output tiles

Compute C=A×B with A of shape 2×4, B of shape 4×4 and no contribution from old C. Columns 0–1 of C form the left tile, columns 2–3 the right. Advance K by two per round. Load one 2×2 panel of A (four doubles) and one four-double panel of B for each output tile. Each A element contributes to four columns and each B element to two rows. The round updates eight outputs twice, for 16 multiply-accumulates.

![Advance along K and check how the two tiles share A, then total the bytes.](@asset/dgemm-two-tiles/steps.en.html?instance=dgemm-two-tiles)

Two rounds give 32 multiply-accumulates or 64 FLOP counting the multiply and add separately. The joint schedule reads 2×12×8=192 bytes and writes 8×8=64 bytes once, totaling 256 bytes or 0.25 FLOP/byte. If independent workgroups compute the tiles and cannot share A through cache, each round duplicates four A elements. That adds 64 bytes over two rounds, totaling 320. These are logical payload bytes, excluding alignment, transaction size, indices and instructions. Adding old C would require another 64-byte read in either schedule.

## Which slot can be overwritten?

Each input slot needs 12×8=96 bytes. Two slots take 192 bytes, plus 64 for eight register accumulators, giving 256 bytes of live on-chip data. A single-slot schedule needs 160 bytes. Two slots still read the same 192 input bytes. They keep the current panel valid while the next loads. A swap waits for the new panel to finish loading, and reuse waits for the last consumer of the old slot. Tan et al. also schedule global loads into registers, stores into shared memory and synchronization on Fermi. Their 362 GFLOP/s peak belongs to that implementation. This example counts capacity and payload by hand. [Original evaluation](https://tanniu.github.io/files/paper5.pdf)
