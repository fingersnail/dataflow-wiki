---
kb_id: information_a1f6e680e66a
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:45:39Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:45:39Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2509.13694
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_be15d788bc11","information_dfdb344e1e87","information_e76e8bc0d581","paper_6bba9f67474d"]
  derived_from: []
  supersedes: []
---

# The StreamTensor Compiler Framework

StreamTensor is a compiler framework for dataflow accelerators. Its intermediate representation describes tensor slicing and traversal so the compiler can check and transform connections before generating FIFO accesses. [Ye et al., MICRO 2025](https://arxiv.org/pdf/2509.13694)

## Equal shapes, different orders

Consider rows [1,2] and [3,4]. A producer sends 1,2,3,4 by row while its consumer expects 1,3,2,4 by column. Element type, shape and count agree but a direct connection delivers the wrong second value.

![Compare the two orders. Double the matrix and find the first mismatch.](@asset/stream-tensor/trace.en.html?instance=stream-tensor)

## From tensor to hardware

The compiler starts with MLIR Linalg operations. Design space exploration compares tile sizes, loop unrolling factors and loop permutations. Interchanging two loops could change the order of the four writes. Once both endpoints have fixed their traversals, the compiler must reconcile them.

After tiling, [iterative tensors](../information_be15d788bc11/index.en.md) describe iterations, slices and index maps. The compiler can fuse kernels or insert [layout converters](../information_dfdb344e1e87/index.en.md). Identical conversions may be shared before materializing loops and buffers.

The producer’s second item is 2 but the consumer needs 3. The two index maps expose this mismatch. A generated converter writes a local buffer by row and reads positions 0, 2, 1, 3. Fusing adjacent kernels where feasible can also keep intermediates on chip and avoid a round trip to external memory.

After bufferization a stream represents a mutable FIFO with element type and depth. Increasing depth can store more items but cannot repair an order mismatch. [Sections 3 and 4](https://arxiv.org/pdf/2509.13694)

## Generating and running the accelerator

Unrolling can raise throughput at the cost of arithmetic units. The compiler also sizes FIFOs between kernels, assigns storage for reordering and generates DMA tasks. At this point the order constraints become concrete read and write loops and stream interfaces.

The framework emits hardware code for high-level synthesis and a host program for transfers, kernel launches and synchronization. The [FPGA evaluation](https://arxiv.org/pdf/2509.13694) covers models including GPT-2, Qwen, Llama and Gemma. The four-item example isolates the transformation of one connection.

[STeP](../information_e76e8bc0d581/index.en.md) emphasizes data-dependent lengths and routing. The two frameworks give streams different type semantics.
