---
kb_id: information_dcaa735f7e61
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:17:27Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:17:27Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf
  related: ["information_fee78f936173","information_58c9ae604153","information_2dfd775baf33","information_d29d074116b4"]
  derived_from: []
  supersedes: []
---

# TETRIS and In-Memory Accumulation

TETRIS places neural network engines on the logic die of a 3D memory stack. It can also update partial sums on the DRAM side. If memory holds 12 and the array produces a contribution of 6, sending the 6 up lets memory form 18 without sending 12 down. [Gao et al., ASPLOS 2017, §3](https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf)

## From a vault to a processing element

A vault is an independently controlled vertical partition spanning several DRAM dies. Its banks share through-silicon vias (TSVs). The logic die has a memory controller, neural network engine and router for each vault. A two-dimensional mesh carries accesses to other vaults.

Within an engine, a shared buffer feeds an array of processing elements with private registers and fixed-point arithmetic. This level resembles [Eyeriss](../information_fee78f936173/index.en.md). The vertical bandwidth lets TETRIS trade shared buffer area for arithmetic units. A smaller buffer can also force unfinished outputs to spill to DRAM. [System and engine, Figures 2 and 3](https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf)

![Two neighboring vaults. Follow weight 3 from a bank to its product with input 4 in a small section of the array.](@asset/vault-sum/structure.en.html?instance=vault-sum-structure)

## Following one output location

Split a dot product into two parts. The first product, 3 × 4 = 12, has already left the logic die. The second is 2 × 3 = 6. Since the next operation needs only the completed dot product, the second product can travel as an update to the same address. Count only scalar values crossing the die boundary for this update, excluding commands, addresses and other burst lanes.

![DRAM sits above logic. Change the second product and follow the gold markers to the die where the old sum meets the contribution.](@asset/vault-sum/trace.en.html?instance=vault-sum)

| Value | Fetch and write | DRAM die accumulation |
| --- | --- | --- |
| Old sum 12 | Travels down to logic | Enters a local latch |
| Contribution 6 | Stays on logic | Travels up to DRAM |
| New sum 18 | Returns through TSVs | Written locally to the original address |

The DRAM die example uses the die-level option in Figure 5. Latches and adders sit near the TSV interface on the DRAM die. An update command causes a local read followed by a write. Another option gives individual banks their own accumulators, trading duplicated circuits for more parallel updates. [In-memory accumulation, §3.3](https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf)

## When the saving disappears

If 12 stays in the shared buffer, the array can produce 18 and write it once. If a subsequent decision depends on the old value, an update alone cannot supply it. The two-to-one comparison applies to spilled output updates and says little by itself about total layer traffic.

A [mapping](../information_58c9ae604153/index.en.md) must also divide work. Partitioning a batch gives independent work to multiple vaults but requires replicated weights and offers little parallelism for one sample. Splitting input channels produces partial sums for the same output and requires reduction. Compared with [Tesseract](../information_2dfd775baf33/index.en.md), another vault-based design, TETRIS specializes the near-data operation for accumulation. [Partitioning across vaults, §4.2](https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf)
