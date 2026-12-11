---
kb_id: information_f3de81e4ae38
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:35:26Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:42:08Z'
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

A single addition in a graph can execute many times. An edge identifies the receiving node and input port. A token's tag identifies the execution that owns the value. Two executions at the same code address can each be waiting for a different partner operand. [Tagged-token model](../information_7dcd7d4b290e/index.en.md)

## How does a backedge supply the next iteration?

Start at i=0. While i<2, give the next iteration the value i+1. Return i on exit. The entry injects the seed 0. A true test routes the current value to the increment. Its first result travels back to the test with value 1 and iteration number 1. The second backedge carries value 2 and iteration number 2. The false test routes 2 to the exit and supplies no further iteration. Value and iteration number happen to agree here. Starting at 10 and testing i<12 would still use iteration numbers starting at zero. Traub first derives the graph with a sufficiently wide iteration field, then addresses finite tags and loop constants. [TR-370, §7.4, p. 80 onward](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=80)

![One loop test receives L/0, L/1 and L/2. Two calls to the same function carry distinct destinations in their parent.](@asset/loop-call-tags/graph.en.svg)

![Trace two loop backedges, then follow two recursive children to separate slots in their parent.](@asset/loop-call-tags/steps.en.html?instance=loop-call-tags)

| Event | Active instances | Backedge or return target | Delivered values |
| --- | --- | --- | --- |
| Choose a trace | Entry | — | — |
| Inject the seed | L/0 | L/0 | i=0 |
| First backedge | L/1 | L/1 | i=1 |
| Second backedge and exit | L/2 | Loop exit | i=2 |
| Create two child calls | P, C1, C0 | C1 → P.L / C0 → P.R | (—, —) |
| Right value first | P, C1 | P.R | (—, 0) |
| Left value arrives | P | P.L → ADD | (1, 0) → 1 |

## Where do two recursive calls return?

Let F(0)=0, F(1)=1 and F(n)=F(n−1)+F(n−2) for n≥2. To evaluate F(2), parent P starts two live contexts C1 and C0 with arguments 1 and 0. They execute the same code, and even iteration number zero can occur in both. C0 carries a return destination for P's right addition port. C1 carries the left destination. If C0 finishes first, only the right slot fills. The other return enables the addition, which produces 1. Shared code therefore needs distinct live operand slots and return destinations. [TR-370, §§7.5–7.6](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=86)

An identifier can safely be reused after the old invocation has finished and no outstanding token or request can still refer to it. Each leaf in this example delivers its sole result and finishes. The parent stays live until it joins the results and delivers its own return. A machine also needs allocation, linkage and storage reclamation. McGill groups sequentially executable work within each invocation. [McGill hybrid dataflow machine](../information_7b767a831781/index.en.md)
