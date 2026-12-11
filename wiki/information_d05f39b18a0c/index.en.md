---
kb_id: information_d05f39b18a0c
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 5
  created_at: '2026-12-11T10:19:48Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T17:52:49Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-21-dp-iii-parenthesization-edit-distance-knapsack/
    - https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Nonserial polyadic dynamic programming

Given matrices A (2×4), B (4×3) and C (3×1), compute their product ABC. Matrix multiplication is associative in exact arithmetic. The two parenthesizations nevertheless produce different intermediate shapes and can require different numbers of scalar multiplications.

## Choosing the first product

Ordinary dense multiplication takes one scalar multiplication per output position per shared dimension. AB costs 2×4×3=24 and has shape 2×3. Multiplying it by C costs another 2×3×1=6. The order (AB)C therefore costs 30. BC costs 4×3×1=12 and has shape 4×1. A times that column costs 2×4×1=8. Both orders produce a 2×1 column, but A(BC) costs only 20. [MIT 6.006, parenthesization](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-21-dp-iii-parenthesization-edit-distance-knapsack/)

Number the matrices from zero. Cell [i,j] holds the minimum cost from matrix i through matrix j. The split k is the last matrix on the left. A singleton costs zero.

For the length-three chain ABC, the split k=1 gives (AB)C. It reads two predecessor costs, m[0,1]=24 for AB (length two) and m[2,2]=0 for C (length one). Combining both in one candidate makes the update **polyadic**. If each chain length is a stage, the edge from C goes directly from length one to length three, skipping length two. That dependency makes the recurrence **nonserial**. The edge carries the cost 0. The extra 6 comes from multiplying the 2×3 result AB by the 3×1 matrix C. [Tan et al., §§1–2](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf#page=2)

In the experiment, leave BC pending. AB is available, so the left path gives a provisional 30 at k=1. Deliver BC and follow the arrow from the updated target back to the selected child.

![Change the width of C and inspect the winning split.](@asset/interval-dp/lab.en.html?instance=experiment)

Change C from 3×1 to 3×2. The k=1 candidate becomes 24+12=36 and k=0 becomes 24+16=40. The saved split switches to 1, so AB is multiplied first.

## Two routes into the same target cell

Fill the upper triangle by subchain length. The diagonal contains the singleton entries A, B and C. AB and BC lie on the next diagonal. Although they share matrix B, their cost entries can be computed independently. Each candidate for [0,2] reads the two cells listed below and adds the cost of the final multiplication.

![Locate AB, BC and the target. Which dependency jumps from length one to length three?](@asset/interval-dp/triangle-split.en.svg)

| Last multiplication | Left cell and cost | Right cell and cost | Join cost | Total once both arrive |
|---|---|---|---|---|
| k=1, (AB)C | [0,1] AB = 24 | [2,2] C = 0 | 2×3×1=6 | 24+0+6=30 |
| k=0, A(BC) | [0,0] A = 0 | [1,2] BC = 12 | 2×4×1=8 | 0+12+8=20 |

Suppose the BC cost entry is delayed at the worker evaluating m[0,2]. The worker already has m[0,1]=24 and the singleton costs. It compares k=1 against ∞ and records 30 as a provisional minimum. The dimensions predict the cost of BC, but this schedule waits for the child entry before comparing k=0. Once 12 arrives, 12+8 replaces 30 and the split changes to 0. The moving numbers in the diagram are costs, measured in scalar multiplications.

![Compare (AB)C while BC is pending. Which split is saved after BC arrives?](@asset/interval-dp/steps.en.html?instance=interval-dp)

| BC entry | k=1, (AB)C | k=0, A(BC) | m[0,2] and split |
|---|---|---|---|
| Pending | 24+6=30 | Wait for m[1,2] | Provisional 30, k=1 |
| Delivered, 12 | 24+6=30 | 12+8=20 | Final 20, k=0 |

To recover a subchain [i,j], emit its matrix if i=j. Otherwise read k=s[i,j], recursively recover [i,k] and [k+1,j], and enclose their product in parentheses. Save s[0,2]=0 when the comparison is final. It points to [0,0] and [1,2]. Reading s[1,2]=1 then selects [1,1] and [2,2]. Replacing the leaves by their matrix names gives A(BC). Stopping at the provisional 30 would recover (AB)C and spend ten additional scalar multiplications.

## Recurrence, parallel candidates and tiled storage

Let d be the dimension sequence, here (2,4,3,1). Set m[i,i]=0. For i<j start at ∞ and compare each candidate **m[i,k]+m[k+1,j]+d[i]×d[k+1]×d[j+1]** for i≤k<j against the running minimum. Save the winning cost and k. A subchain’s endpoints fix its output shape. Replacing either child by a cheaper order for that shape leaves the final multiplication valid. This is the optimal substructure. [Tan, Sun and Bu, §2, equations 1–2](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf#page=2)

For n matrices there are n(n+1)/2 cost cells. Each length ℓ tries ℓ−1 splits per cell, so the total candidate count is (n³−n)/6. Even the single top cell has independently evaluable splits once the children are ready.

Suppose column 2 is local and columns 0 and 1 are remote. The left child for k=1 is m[0,1]=24. If the singleton cost at [0,0] is also fetched explicitly, the two remote eight-byte cost entries total 16 bytes. Generating the known zero locally reduces the input payload to 8 bytes. Dimensions are already local. This counts cost-table traffic, separate from the later matrix products. A tile can reuse a fetched cell for several parents while its entries fit in local storage. [Tan et al., §§2–3](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf#page=2)

## The same dependencies in polygon triangulation

For a convex quadrilateral numbered 0 to 3, minimizing the sum of triangle costs also requires a choice of diagonal. With cost equal to the product of vertex weights (2,4,3,1), diagonal 0–2 yields triangles 012 and 023 costing 24+6. Diagonal 1–3 yields 123 and 013 costing 12+8. The children are subpolygons and the join adds a triangle cost. The dependency pattern survives a change of objects.
