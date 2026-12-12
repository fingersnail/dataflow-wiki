---
kb_id: information_89cd81e8b711
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T04:43:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T04:43:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 5
ai_generated: true
links:
  source:
    - https://engineering.unt.edu/cse/research/labs/csrl/files/dataflow-survey-2014.pdf
    - https://dspace.mit.edu/entities/publication/db53bf88-50f7-4457-a9a3-f7828b2ae34f
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf
    - https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf
    - https://ptolemy.berkeley.edu/ptolemyII/ptII11.0/ptII11.0.1/ptolemy/domains/ddf/doc/main.htm
  related: ["information_8f7096e24c31", "information_15c41029b68a", "information_7dcd7d4b290e", "information_f3de81e4ae38", "information_bbcd15c0fc5b", "information_8ea078700523"]
  derived_from: []
  supersedes: []
---

# Dynamic Dataflow Model

The dynamic dataflow model lets several calls or loop iterations have inputs waiting at the same program node, with each instance becoming ready independently. Suppose call A supplies 8 to a subtraction and its right operand is late. Call B supplies 11 and 4. Even a machine with one subtractor can compute 7 for B first and keep 8 for A. [Arvind and Culler, Dataflow Architectures](https://dspace.mit.edu/entities/publication/db53bf88-50f7-4457-a9a3-f7828b2ae34f)

## One program node, several instances

The program defines `S(x, y) = x − y` once. S specifies the operation and its input positions. Each call creates its own execution state. Unfold the calls on paper and there are two subtractions, each with a left port, a right port and a return destination. A machine can share the code for S and distinguish the positions by instance. In the diagram, two pairs of ports feeding one minus sign represent two sets of waiting operands. [Resource Management for the Tagged Token Dataflow Architecture, chapter 2](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf#page=20)

The classic [static dataflow model](../information_15c41029b68a/index.en.md) allows one token per arc at a time. The single-slot example below reuses one pair of ports and admits B after A returns. Duplicating a static subgraph would also let the calls overlap, at the cost of provisioning both copies in advance. In both models, arriving data can enable an operation and independent nodes can run in parallel.

![A computes 8 − 6 and B computes 11 − 4. Change which right operand arrives first. At the first return, find the left operand still waiting. Gold denotes A, blue denotes B, and L and R mark the left and right ports.](@asset/instance-return/calls.en.html?instance=instance-return)

Let B supply 4 first. In the single-slot graph both of B’s values wait at the entrance. Routing 4 to A would compute 8 − 4 = 4, a subtraction that neither call requested. With separate matches, B sends 11 and 4 into the subtractor and 7 travels back to B. Only when 6 arrives does A get 2. Switch the first right operand to A’s 6 and both graphs return 2 first. This example assumes an available subtractor and destinations that accept results immediately. The animation shows event order, with no timing scale.

## What a firing consumes

In the abstract tagged model, an arc can hold tokens from many instances. An ordinary binary node becomes ready for an instance when both input arcs hold a token for that instance. Matching can reach past an earlier arrival. Suppose the left arc holds A then B, and the right arc holds B then A. Inspecting only the heads of both queues would block two complete pairs. A real machine’s matching store limits the number of instances it can hold. [Dataflow architecture survey, §4.3](https://engineering.unt.edu/cse/research/labs/csrl/files/dataflow-survey-2014.pdf#page=20)

In a tagged implementation the destination node, call and iteration can identify the instance. The port determines the operand’s position. Here the node S and iteration stay fixed. Each pair lists left then right, with a dash for a vacant port. Separating readiness from execution makes it possible to see what could wait for a busy arithmetic unit. [Activity names in the U-interpreter](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf#page=20)

| Event | A inputs | B inputs | Returns so far |
| --- | --- | --- | --- |
| A sends 8 on the left | (8, —) | (—, —) | — |
| B sends 11 on the left | (8, —) | (11, —) | — |
| B sends 4 on the right | (8, —) | (11, 4) | — |
| B runs and returns | (8, —) | (—, —) | B gets 7 |
| A sends 6 on the right | (8, 6) | (—, —) | B gets 7 |
| A runs and returns | (—, —) | (—, —) | B gets 7, A gets 2 |

Only B is ready after the third event. When the scheduler selects B, the subtraction consumes just B’s two inputs. The result must carry enough information to find B’s successor. If the caller fills an array indexed by A and B, the array is [2, 7]. Appending results in arrival order would give [7, 2]. Comparing runs therefore requires specifying what the observer sees, such as a value per call or an ordered stream. See [Determinacy of Dataflow Graphs](../information_fa60f4415064/index.en.md).

## Loops, recursion and returns

Iterations 0 and 1 of call A may both visit S. If 8 from iteration 0 and 4 from iteration 1 arrive first, marking both with A alone would again allow a false match. Sending them to (A, 0) and (A, 1) keeps two separate waiting entries. A feedback edge carrying a value to the next iteration must also change its destination iteration. If iteration 1 needs the sum from iteration 0, having its own storage still leaves it waiting for that sum. [Loops and recursion](../information_f3de81e4ae38/index.en.md) · [Loop and call rules in the U-interpreter](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf#page=34)

A recursive call also needs a return address and the enclosing context. A parent invoking the same code for two subproblems assigns a distinct identity to each child. On return, the saved destination restores the parent’s identity and selects the appropriate port in the parent. Even when the right branch finishes first, its value reaches the right port.

## Matching storage and limits on concurrency

Different machines locate waiting operands in different ways. The [Manchester machine](../information_bbcd15c0fc5b/index.en.md) looks for a partner by tag. [Monsoon](../information_8ea078700523/index.en.md) allocates activation frames. The same instruction uses the same offset in different frames to find distinct slots. The first arrival fills an empty slot. The second extracts the saved value and empties the slot. Only the earlier operand needs to live in the slot. The logical pair in the table can go straight to execution on the second arrival. [Papadopoulos and Culler, Fig. 1 and section 2](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=2)

If four calls all send left operands first, a matching store needs four free entries to accept them all. With two entries, one option is to limit the number of admitted calls and let their partners reach them. Reusing an identity too soon could route a delayed token from an old call into a new one. Safe reuse requires accounting for outstanding messages or distinguishing stale messages with additional identifiers. In [Tagged-Token Dataflow](../information_7dcd7d4b290e/index.en.md), change arrival order to see entries accumulate and become available again.

## Dynamic rates in stream processing

The architectural distinction concerns how executions of the same node share storage. In the stream modeling tool Ptolemy II, dynamic dataflow (DDF) allows consumption or production rates to vary between firings. For example, a control value can select which of two inputs an actor reads next. [Synchronous dataflow (SDF)](../information_b080508f595a/index.en.md) fixes the rates on each port. The subtraction above still reads two values and writes one on each firing. Whether calls overlap and whether the rates vary are independent questions. [Ptolemy II DDF domain](https://ptolemy.berkeley.edu/ptolemyII/ptII11.0/ptII11.0.1/ptolemy/domains/ddf/doc/main.htm)
