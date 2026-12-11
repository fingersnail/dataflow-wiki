---
kb_id: information_4b69f42b9ecb
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:29:00Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:45:42Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1016/j.procs.2014.05.116
    - https://patentimages.storage.googleapis.com/5f/ee/4a/11fa8d3a2a9238/CN104965761B.pdf#page=7
  related: ["information_b6f1e5ebaff4"]
  derived_from: []
  supersedes: []
---

# Heterogeneous Compilation in COStream

Wei et al. describe an x86 multicore compiler that expands COStream composites into actors, constructs a dataflow graph, partitions and schedules the work, and generates C++ with POSIX threads. [Wei et al., Fig. 3 and §4](https://doi.org/10.1016/j.procs.2014.05.116)

A separate CPU/GPU design takes a COStream program as input and emits C++ and OpenCL. It uses a synchronous dataflow graph to partition and schedule tasks and to optimize data movement and generated code. [CN104965761B, Fig. 1 and specification paragraph 0027, PDF p. 7](https://patentimages.storage.googleapis.com/5f/ee/4a/11fa8d3a2a9238/CN104965761B.pdf#page=7)

## From actor partitions to transfers

Partitioning assigns operations to processing units. An edge crossing the cut needs a representation, a transfer direction and receive storage. A local edge may only pass a reference. Batch size and stage order determine whether one transfer can overlap computation on another batch. Two stages sharing a link cannot both count its full bandwidth. The COStream paper describes graph partitioning and backend generation. The matrix below is an independent cost model. [Wei et al., compiler framework](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## Output ownership and partial-sum reduction

Using zero-based indices, set W[j,i]=1+i+j and x[i]=i+1. The host supplies x and collects the output. The device owns weights for the last half of the rows or columns, rounded down. With a row cut every remote dot product reads all of x and returns a final row value. With a column cut only part of x crosses, but every row returns a partial sum. The host must combine the terms before applying a nonlinear activation. For partial sums −2 and 3, clipping their sum at zero yields 1; clipping each first yields 3.

![Experiment: which matrix dimension crosses the cut?](@asset/costream-dense-partitions/lab.en.html?instance=costream-dense-partitions-lab)

For two rows and four columns the dot products are 1+4+9+16=30 and 2+6+12+20=40. A row cut sends 16 B and returns 4 B (40). A column cut sends 8 B and returns 8 B (25,32); adding host terms 5 and 8 gives the same [30,40]. These are per-sample payloads with resident weights. Link latency, packing and reduction time affect the actual choice.

## How can the same layer be partitioned two ways?

For this worked comparison we choose two mappings for a dense layer followed by element-wise ReLU. Both weight rows are available as independent tasks that can be placed separately. The input is x=[1,2,3,4], row 0 is [1,0,1,0], and row 1 is [0,1,0,−1]. With zero biases, the dot products are 1+3=4 and 2−4=−2. ReLU takes the larger of zero and each result, yielding [4,0]. Each item is a 32-bit float (4 B). Weights already reside where they are used. Count all four multiply-accumulates per row, including zero coefficients; count only input and result payloads crossing the chosen boundary.

- **Two x86 nodes.** Node 0 supplies samples and collects results. Node 1 computes the whole dense layer and activation, doing eight multiply-accumulates and two activations per sample. The input edge transfers 16 B and the result edge returns 8 B.
- **A CPU and one GPU.** Split the same computation by output row. The CPU computes row 0 and the GPU row 1, each doing four multiply-accumulates and one activation. Each row needs the entire input, so the GPU still receives 16 B. It returns only its own 4 B. The host assembles the vector in row order.

![Advance both partitions of one dense layer stage by stage and compare cumulative boundary traffic and outputs.](@asset/costream-dense-partitions/steps.en.html?instance=costream-dense-partitions)

| Stage | Cluster cumulative | Host/GPU cumulative | Row values |
| --- | --- | --- | --- |
| Fix the computation graph | 0 B | 0 B | — |
| Transfer input | 16 B | 16 B | — |
| Compute the two rows | 16 B | 16 B | 4, −2 |
| Activate each row | 16 B | 16 B | 4, 0 |
| Gather on the host | 24 B | 20 B | 4, 0 |

## Two-sample scheduling and input-buffer reuse

Use the same two weight rows. The host holds sample inputs and collects results. The CPU computes row 0, the GPU computes row 1, and each applies ReLU locally. Sample n is [1,2,3,4]. For sample n+1 use [4,3,2,1], giving 4+2=6 and 3−1=2. The host gathers by **sample number and row number**, so it cannot pair the 4 from n with the 2 from n+1.

| Event boundary (read down) | One GPU input buffer A | Two GPU input buffers A and B |
| --- | --- | --- |
| Start n | Host → A sends 16 B. Once the copy finishes, the GPU starts reading A. | Same transfer. B is free. |
| GPU still reads n; CPU has row 0 of n, value 4 | Writing n+1 to A would overwrite live input. The transfer waits. | Host can send the 16 B of n+1 to B while A still belongs to n. |
| GPU finishes its last read of A | Host → A may now send n+1, even before the result of n returns. | If the copy to B has finished, the input of n+1 is ready. |
| Activated GPU row 1 of n returns | GPU → host sends 4 B, value 0. The host can now assemble [4,0]. | Same gather condition. Prefetching n+1 cannot deliver n earlier on its own. |
| Both rows of n+1 finish | CPU has 6; GPU → host returns 2. The host gathers [6,2]. | The result is again [6,2]. |

The second buffer increases GPU input storage from 16 B to 32 B and gives the next write a destination disjoint from the ongoing read. Both schedules send 32 B host → GPU and return 8 B GPU → host across the two samples. The table gives dependency-permitted order. Actual overlap depends on the copy engine, queues, bandwidth and submission times. The schedule and payloads here are worked calculations.

[How COStream declares window rates](../information_b6f1e5ebaff4/index.en.md)
