---
kb_id: information_1a7acc1e6979
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:13:41.531Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:20:25.446Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf
    - https://www.cs.utexas.edu/~skeckler/pubs/UTCS_tr2008_31.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# TRIPS and Explicit Data Graph Execution

TRIPS is a University of Texas at Austin processor implementing an Explicit Data Graph Execution (EDGE) instruction set. The compiler builds blocks and encodes in a producer instruction which inputs of other instructions in the block receive its result. Operands determine when instructions can execute. Blocks commit their register and memory effects in program order. [Gebhart et al., §2, Fig. 1](https://www.cs.utexas.edu/~skeckler/pubs/UTCS_tr2008_31.pdf)

## Two targets for one sum

Suppose R1 holds 4, R2 holds 3, and a separate path supplies address p. An ordinary two-input ADD sends its sum to two destinations. ST is a store instruction with address and data inputs. WRITE R7 denotes the block's register-write output. M[p] denotes the memory word at p. The block-ending branch BR sends the next block address N to the global control tile. R7 and M[p] both start at zero.

```text
Read R1 (4) → ADD left input
Read R2 (3) → ADD right input
ADD.T0 → ST.data      p → ST.addr
ADD.T1 → WRITE R7
BR → N
```

T0 and T1 are explicit target fields in the same ordinary ADD. Each identifies a consumer position. The prototype's immediate format retains only T0. Supplying 3 from R2 leaves both target fields available for the result edges. The store address and data may arrive in either order. [Instruction formats, Fig. 1](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=2)

![Deliver the sum and delay the store address. Compare working and committed values.](@asset/trips-block-commit/trace.en.html?instance=trips-block-commit)

| Event | Block-local values | Buffered outputs | Committed (R7,M[p]) |
| --- | --- | --- | --- |
| Fetch the block | — | — | 0, 0 |
| Compute 4+3 first | ADD.T0 → ST.data=7 | ADD.T1 → WRITE R7=7 | 0, 0 |
| Deliver p first | ST.addr=p | — | 0, 0 |
| Supply remaining input and branch result | RT + DT + BR(N) → GT | R7=7 · M[p]=7 | 0, 0 |
| GT sends commit in order | GT → RT, DT | R7=7 · M[p]=7 | 0, 0 |
| RT and DT commit the writes | — | — | 7, 7 |
| GT receives both acknowledgments and releases resources | RT, DT → GT | — | 7, 7 |

## Who makes the buffered writes take effect?

1. **Completion.** The register tiles (RTs) report that the expected register writes have arrived. The data tiles (DTs) report arrival of the expected stores. The global control tile (GT) also receives the branch target N over the operand network. With all three inputs the GT detects completion. Committed state still reads (0,0).
2. **Commit command.** When the valid block's turn comes, the GT broadcasts its commit command. In the prototype the GT can send it once all older blocks' commands have been sent. Each tile handles them in order.
3. **Update and acknowledgment.** The responsible RT writes 7 to architectural register R7. The responsible DT stores 7 at M[p]. Both groups of tiles aggregate and return commit acknowledgments. Once the GT has both acknowledgments it can safely release the block's resources. The reading (7,7) shows the state after both writes take effect.

[Commit message sequence, Fig. 5(b)](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=6) · [Completion, commit and acknowledgment protocol, §4.4](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=7).

## EDGE addressing and the lifetime of a block

### Which edges need the architectural register file?

EDGE code partitions control flow into instruction blocks. Within a block, a producer encodes consumer instruction slots and input ports. The operand network delivers its result there. The receiving slot holds early inputs and issues when data and predicate requirements are met. Scalar values surviving a boundary pass through explicit register reads and writes. Memory accesses also obey ordering constraints. Keeping a frequently used edge inside the block can avoid an inter-block transfer. Target-field limits, block capacity and branch paths constrain that choice. [Sankaralingam et al., §§2 and 4.2](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=7)

### Completion, speculation and in-order commit

Multiple blocks can occupy the processor. Register and data tiles report receipt of their expected outputs, and global control also needs the branch destination. A younger block with all outputs ready still waits for its turn to commit. Otherwise register writes or stores on a wrong path could become visible. Commit commands and acknowledgments require additional communication. Holding speculative results consumes buffers and block slots even when the longest data-dependence chain is short. [Original paper, Fig. 5(b) and §4.4](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=7)

The experiment represents the register tiles by R7 and collapses their completion reports into one event. A and B each write R7. A bad prediction squashes B. That run ends with A committed and does not simulate refetch on the correct path.

![Complete two blocks in different orders and inspect the commit frontier](@asset/trips-block-commit/experiment.en.html?instance=trips-block-commit-lab)

Without scripts: If B computes 9 first, R7 stays 0. A computes and commits 4 first. A correct prediction permits B to commit 9 next. A wrong prediction squashes B and leaves R7 at 4.
