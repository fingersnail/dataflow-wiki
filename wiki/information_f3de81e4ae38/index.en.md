---
kb_id: information_f3de81e4ae38
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:35:26Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:30:14Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf
  related: ["information_7dcd7d4b290e","information_7b767a831781"]
  derived_from: []
  supersedes: []
---

# Loops and recursion in dataflow graphs

Successive loop iterations can execute the same instruction, and concurrent calls can run the same code. In the tagged-token model an edge specifies the receiving node and port. The tag travelling with a value identifies which execution should receive it. [Tagged-token model](../information_7dcd7d4b290e/index.en.md)

## How does a backedge supply the next iteration?

Start i at 0. When i<2 is true, the increment node computes i+1 and the backedge carries that value to the same test. In `L/1`, L identifies the loop context and 1 is the iteration number, counting from zero. The first increment produces 1 and D on the backedge advances the iteration field from 0 to 1. The second increment produces 2 and D advances the field to 2.

The test receives (L/2, value 2) and finds 2<2 false. D-inverse on the false path resets the iteration field, delivering (L/0, value 2) outside the loop. In Traub’s single-loop model the outside receiver matches at iteration 0. The context and value are preserved. Counting from 10 to 12 instead would give (L/2, value 12) at the final test and (L/0, value 12) outside. [Traub §7.4, p. 81](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=81)

## What distinguishes two inner loops that both start at iteration 0?

Outer iteration 0 starts an inner loop in context N₀, and outer iteration 1 starts one in N₁. Both execute the same ADD at inner iteration 0. Let 10 arrive at the left port in N₀ and 7 at the right port in N₁. Read across each row. N₀ still needs a right operand, and N₁ needs a left operand. When 1 arrives addressed to N₀/0.R, the first row consumes 10 and 1 and delivers 11 to outer iteration 0. The 7 stays in its slot, and outer iteration 1 still has no result.

![Both contexts are at inner iteration 0. A 10 waits at N₀.L and a 7 at N₁.R. A 1 arrives at N₀.R. Only N₀ fires, sending 11 to outer iteration 0. The 7 stays at N₁.R.](@asset/loop-call-tags/nested-contexts.en.svg)

The dashed arrows show the saved return destinations. The solid arrow shows a delivery. Traub gives a second reason for a fresh context on each entry. A value held constant throughout one inner loop can change on the next outer iteration. Each entry therefore needs its own constant area, even though all entries share code. A recursive call likewise needs a destination for its result. [Traub §7.5](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=86)

## Where do two recursive calls return?

Let F(0)=0 and F(1)=1, with F(n)=F(n−1)+F(n−2) for n≥2. Each active call has its own frame for its operands and return destination. A child’s return destination is a pair (parent frame, input port). To compute F(2), parent P reserves two slots. Both children return to P, each to a different port. P.R is where P waits for its right operand, and P.L holds its left operand. Child C0 computes F(0) with return address P.R. Child C1 computes F(1) with return address P.L. If C0 returns first, P holds (empty,0). If C1 returns first, it holds (1,empty). Either way P can add to produce 1 once both slots are full. [TR-370, §§7.5–7.6](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=86)

![One loop test receives L/0, L/1 and L/2. Two calls to the same function carry distinct destinations in their parent.](@asset/loop-call-tags/graph.en.svg)

![Trace two loop backedges, then follow two recursive children to separate slots in their parent.](@asset/loop-call-tags/steps.en.html?instance=loop-call-tags)

| Event | Active instances | Backedge or return target | Delivered values |
| --- | --- | --- | --- |
| Choose a trace | Entry | — | — |
| Inject the seed | L/0 | L/0 | i=0 |
| First backedge | L/1 | L/1 | i=1 |
| Second backedge and exit | L/2 | False path → outside | Test (L/2, value 2) → outside (L/0, value 2) |
| Create two child calls | P, C1, C0 | C1 → P.L / C0 → P.R | (—, —) |
| Right value first | P, C1 | P.R | (—, 0) |
| Left value arrives | P | P.L → ADD | (1, 0) → 1 |

## Tree expansion, scheduling order and live storage

A frame is live from allocation until its call returns. A frame is runnable when it can take its next step, such as expanding a new call, returning a base value or adding two delivered operands. A parent holding only a right value of 0 stays live and waits for its empty left slot to fill. The experiment selects a runnable frame and tracks both total allocations and the peak number live. An iterative algorithm need only retain neighboring terms, such as (0,1)→(1,1)→(1,2). Reusing subresults changes both the work and the available parallelism.

![Experiment: schedule an invocation in the recursion tree](@asset/loop-call-tags/lab.en.html?instance=loop-call-tags-lab)

F(3) starts as #1, creating #2=F(2)→#1.L and #3=F(1)→#1.R. Return #3 first: the root holds (empty,1) and cannot add. Expanding #2 creates F(1) and F(0); their returns allow #2 to deliver 1 to the root’s left slot. The root returns 2. Five frames are created. Expanding #2 before returning #3 can keep all five live; returning #3 first limits the peak to four.

## When can a frame identifier be reused?

An identifier can safely be reused after the old invocation has finished and no outstanding token or request can still refer to it. Each leaf in this example delivers its sole result and finishes. The parent stays live until it joins the results and delivers its own return. A machine also needs allocation, linkage and storage reclamation. McGill groups sequentially executable work within each invocation. [McGill hybrid dataflow machine](../information_7b767a831781/index.en.md)
