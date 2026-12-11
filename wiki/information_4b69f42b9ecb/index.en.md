---
kb_id: information_4b69f42b9ecb
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:29:00Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:27:18Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.sciencedirect.com/science/article/pii/S1877050914002932
  related: ["information_b6f1e5ebaff4"]
  derived_from: []
  supersedes: []
---

# Heterogeneous Compilation in COStream

A COStream compiler expands an operator network into a rate-annotated graph, assigns actors or batches to processors, and schedules computation and transfers across cut edges. On an x86 cluster the partition trades off node load against inter-node traffic. A CPU/GPU target also introduces device storage limits, host transfers and opportunities to replicate independent work subject to state dependences. [Wei et al., COStream compiler framework, Fig. 3](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## From actor partitions to transfers

Partitioning assigns operations to processing units. An edge crossing the cut needs a representation, a transfer direction and receive storage. A local edge may only pass a reference. Batch size and stage order determine whether one transfer can overlap computation on another batch. Two stages sharing a link cannot both count its full bandwidth. The COStream paper describes graph partitioning and backend generation. The matrix below is an independent cost model. [Wei et al., compiler framework](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## Output ownership and partial-sum reduction

Using zero-based indices, set W[j,i]=1+i+j and x[i]=i+1. The host supplies x and collects the output. The device owns weights for the last half of the rows or columns, rounded down. With a row cut every remote dot product reads all of x and returns a final row value. With a column cut only part of x crosses, but every row returns a partial sum. The host must combine the terms before applying a nonlinear activation. For partial sums −2 and 3, clipping their sum at zero yields 1; clipping each first yields 3.

![Experiment: which matrix dimension crosses the cut?](@asset/costream-dense-partitions/lab.en.html?instance=costream-dense-partitions-lab)

For two rows and four columns the dot products are 1+4+9+16=30 and 2+6+12+20=40. A row cut sends 16 B and returns 4 B (40). A column cut sends 8 B and returns 8 B (25,32); adding host terms 5 and 8 gives the same [30,40]. These are per-sample payloads with resident weights. Link latency, packing and reduction time affect the actual choice.

## How can the same layer be partitioned two ways?

Use `host input → dense fully connected layer (4 inputs, 2 outputs) → element-wise ReLU → host output`. A sample contains four 32-bit floats. Two weight rows give two dot products. ReLU replaces a negative result with zero. Assume the weights already reside where they are used, biases are zero, and exclude headers, initial weight transfers and cache traffic. In this dense accounting even a zero coefficient costs one multiply-accumulate.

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

## How does the partition become a schedule?

The cluster mapping has input preparation, remote computation and result collection stages. In the hybrid mapping the host can compute its row after submitting the GPU input, then wait for the matching GPU row before gathering that sample. Overlapping the next sample’s transfer with current computation requires independent buffers. Batching amortizes fixed launch costs but increases in-flight storage and device memory demand. The 24 B and 20 B are payload counts across the specified boundary per sample, and the operation counts are analytical. Predicting time requires bandwidth, launch overhead and measured device rates. [How COStream expresses window rates](../information_b6f1e5ebaff4/index.en.md)
