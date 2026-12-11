---
kb_id: information_71909be1c8e5
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:10:25Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:21:20Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://tenstorrent.com/en/hardware/cards
    - https://docs.tenstorrent.com/tt-metal/v0.70.0/tt-metalium/tt_metal/examples/matmul_single_core.html
    - https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/matmul_single_core.cpp
    - https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/dataflow/reader_single_core_mm.cpp
    - https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/compute/mm.cpp
    - https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/dataflow/writer_single_core_mm.cpp
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Dataflow on a Tenstorrent Tensix core

On a Tenstorrent Wormhole n150, a Tensix core can fetch matrix tiles while it computes on earlier tiles. A reader and a writer issue transfers across the network on chip (NoC) between device dynamic random-access memory (DRAM) and the core’s level-one static RAM (L1 SRAM). A compute kernel draws two tiles from local queues and directs the matrix engine to multiply and accumulate them. When the second tile reaches SRAM, where is the result? The multiply may still be ahead. [Wormhole cards](https://tenstorrent.com/en/hardware/cards) · [TT-Metalium v0.70.0 single-core matmul](https://docs.tenstorrent.com/tt-metal/v0.70.0/tt-metalium/tt_metal/examples/matmul_single_core.html)

## From DRAM to the front of a queue

In the **TT-Metalium v0.70.0** single-core example, the host places the inputs in device DRAM and configures the reader (RISCV_1), writer (RISCV_0) and compute kernel on one Tensix core. Three circular buffers (CBs) in local SRAM hold two tiles each. CB0 carries A, CB1 carries B and CB16 carries C. A producer reserves space at the back and publishes a tile. A consumer reads from the front and returns the slot. Since the same two slots are used repeatedly, the consumer must say when it has finished with each tile. [Host buffer and kernel configuration](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/matmul_single_core.cpp)

Trace a reduced input by hand. A and B each occupy one 32 × 32 tile of bfloat16 values, a 16-bit floating-point format. A is the identity matrix. B has a 7 in its upper left corner and zeros elsewhere. The product C should equal B. The figure follows C’s upper left element through one possible interleaving. Each step advances a group of program actions, with no timing implied.

The reader calls `cb_reserve_back` for A, obtains a slot with `get_write_ptr` and issues `noc_async_read_tile`. After `noc_async_read_barrier` returns, it publishes A with `cb_push_back`. It repeats this sequence for B. Pause at “B has arrived”. The slot in SRAM holds B’s bytes, yet CB1 still reports zero readable tiles. If the reader pauses here, compute’s second `cb_wait_front` must keep waiting. [Reader kernel](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/dataflow/reader_single_core_mm.cpp)

![Pause after publishing B. Where does the computed C₀₀ = 7 first appear? Then issue the write and watch when the CB16 slot can be reused.](@asset/tensix-tile-handoff/steps.en.html?instance=tile)

[Key states (standalone page)](index.en.html)

| Step | CB0 / CB1 readable | Destination C₀₀ | CB16 readable | DRAM C₀₀ |
| --- | --- | --- | --- | --- |
| Launch | 0 / 0 | 0 | 0 | — |
| B has arrived | 1 / 0 | 0 | 0 | — |
| Publish B | 1 / 1 | 0 | 0 | — |
| Multiply | 0 / 0 | 7 | 0 | — |
| Pack and publish | 0 / 0 | — | 1 | — |
| Write outstanding | 0 / 0 | — | 1 | Unconfirmed |
| Complete write | 0 / 0 | — | 0 | 7 |

## After both queues have a tile

Compute configures matrix multiplication with `mm_init` and acquires destination registers for an output tile with `tile_regs_acquire`. It calls `cb_wait_front` on each input, then uses `matmul_tiles` to drive unpacking and the matrix multiply-accumulate into the destination. A `cb_pop_front` on each input releases the used slots for the reader. With multiple tile pairs along the reduction dimension, compute repeats these waits, multiplies and pops while retaining the partial sum in the same destination tile. These function names denote Metalium kernel calls. A single call can drive multiple low-level instructions. [Compute accumulation loop](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/compute/mm.cpp)

After the final pair, `tile_regs_commit` and `tile_regs_wait` synchronize math with packing. Compute reserves an output slot, calls `pack_tile` to fill it, publishes it to CB16 with `cb_push_back` and releases the registers. If both output slots hold earlier results, the reservation must wait for the writer to return space. The completed product stays in registers during that wait. [Packing and publication](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/compute/mm.cpp)

## When can the writer return the slot?

After `cb_wait_front(16, 1)` returns, the writer gets the source address with `get_read_ptr` and sends the tile to C’s DRAM address with `noc_async_write_tile`. The outstanding transfer still owns the source slot. The writer waits for `noc_async_write_barrier` before calling `cb_pop_front`. DRAM now holds the 7 in C’s upper left corner. Compare this with operand-driven firing in *Dataflow architecture*. Here the kernel loop and its waits determine who takes the next inputs. The reader’s indexing order determines which tiles meet at the two queue fronts. [Writer kernel](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/dataflow/writer_single_core_mm.cpp) · [Dataflow architecture](information_8f7096e24c31)

## Circular-buffer capacity and backpressure

A slot passes from free to reserved by the producer, then from published to released by the consumer. The write pointer identifies space in L1 for incoming bytes. The readable count covers published tiles still in the queue. The NoC barrier and queue instructions govern transfer completion and publication separately. The host-configured page size and slot count bound the storage used by this protocol. [TT-Metalium v0.70.0 single-core matmul](https://docs.tenstorrent.com/tt-metal/v0.70.0/tt-metalium/tt_metal/examples/matmul_single_core.html)

### How a slow writer delays the next pack

Let compute pack three consecutive results while the writer pauses. A two-slot CB16 accepts two results. The third reservation needs the writer to return a slot. After the writer gives the NoC the first tile's address, the transfer can still read that location. Completion followed by a pop allows reuse of the old page. A deeper queue absorbs short bursts at the cost of local SRAM. Sustained throughput is still limited by the slowest stage.

### Pause the writer during a three-tile burst

In this teaching schedule compute first tries to publish tiles 1–3. The writer handles the head, then compute retries. Vary capacity and writer progress to inspect tile IDs.

![Pause the writer during a three-tile burst](@asset/tensix-tile-handoff/lab.en.html?instance=experiment)

| CB16 slots | Writer progress | Total tiles published | Current queue | Tiles waiting to pack |
| --- | --- | --- | --- | --- |
| 2 | Write issued | 2 | [1,2] | 1 |
| 2 | Barrier returned and popped | 3 | [2,3] | 0 |
| 1 | Barrier returned and popped | 2 | [2] | 1 |
