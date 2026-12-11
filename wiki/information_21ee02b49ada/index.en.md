---
kb_id: information_21ee02b49ada
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:19:10Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:26:47Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 5
ai_generated: true
links:
  source:
    - https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
    - https://arxiv.org/abs/2006.05600
    - https://cs.au.dk/fileadmin/site_files/cs/research_areas/centers_and_projects/cpn/An_Introduction_to_the_Practical_Use_of.pdf
    - https://cpntools.org/
    - https://link.springer.com/article/10.1007/s00165-010-0161-4
    - https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf
  related: ["information_8f7096e24c31", "information_15c41029b68a", "information_7dcd7d4b290e", "information_b080508f595a"]
  derived_from: []
  supersedes: []
---

# Petri Nets

A **Petri net** describes a discrete event by specifying what must be available before it can happen and what it changes when it does happen. Suppose two tasks have all their inputs but share a buffer with two free slots. Starting the first task requires both slots. Starting the second requires one. Either task can start first, and either choice makes the other task wait. Put two tokens in a circle representing free slots, and the resource constraint can be drawn alongside the input dependencies.

The model grew out of Carl Adam Petri’s work on concurrent systems. This article starts with a place/transition net (P/T net). When using one to describe a dataflow machine, first decide what a token in each place means. An available operand, an operation in progress and permission to write a result each call for a different place. Keeping them distinct lets us tell whether an operation lacks data or somewhere to put its result. [Murata’s survey of place/transition nets, §§I–III](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf)

## Places, transitions and markings {#net-structure}

A circle denotes a **place**. It holds tokens representing part of the system’s state. A box or bar denotes a **transition**, an event that can occur. Directed arcs connect nodes of different kinds. An arc from a place to a transition specifies how many tokens the transition takes from the place. An arc in the other direction specifies how many it puts there. An unlabeled arc usually has weight one. A net with unit arc weights is called ordinary. A place in an ordinary net can still accumulate many tokens.

Listing the token counts of all places in a fixed order gives the **marking**. For a task A, let three places mean ready, running and done. Its initial marking is (1,0,0). Starting A yields (0,1,0), and finishing A yields (0,0,1). These are three states of the same net. The drawing alone cannot tell us whether A can start immediately. We also need the initial marking. Giving start and finish separate transitions makes the intermediate state visible, so that other parts of the model can account for a resource while A is using it.

### Computing a firing {#firing-rule}

Let $P$ be the set of places and $T$ the set of transitions. Write $Pre(p,t)$ for the number of tokens transition $t$ takes from place $p$, and $Post(p,t)$ for the number it deposits there. A missing arc has weight zero. A marking $M$ assigns a nonnegative integer to each place. When $M(p)\ge Pre(p,t)$ for every $p$, the transition is **enabled**. It can now be selected to fire. Merely enabling it leaves the tokens where they are. A firing makes all withdrawals and deposits in one step and produces the marking

$$
M'(p)=M(p)-Pre(p,t)+Post(p,t).
$$

Suppose $t$ takes two tokens from $p$ and one from $q$, then places one in $r$. It can fire from $(2,1,0)$, yielding $(0,0,1)$. From $(1,1,0)$ it lacks the second token at $p$. It cannot withdraw the token at $q$ in advance and wait for another delivery. With unrestricted place capacities the test concerns inputs alone. Had $r$ already held seven tokens, this firing would still succeed and leave eight there. [Murata, §II, transition rule and capacity](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=3)

## Concurrency, synchronization and conflict {#concurrency}

Seeing two enabled events leaves a question open. Each might be able to take its own inputs without disturbing the other. Alternatively, both might need the same input, and taking it away could disable the other event. Counting the lit transitions gives the same answer in both cases.

In the experiment below, tasks A and B each have a ready place, a running place and a done place. A+ means start A and A− means finish A, with the same convention for B. Each task starts with one ready token. In the independent model, fire A+ and check whether B+ remains available. Reset, switch to the shared model and repeat the very same step. Watch the marking in the net and the current position in the reachability graph.

![Fire start and finish events in two tasks. Compare enabled events, token counts and the reachability graph with independent tasks, shared slots and a missing slot return.](@asset/petri-lab/index.en.html?instance=petri-lab#independent)

### Independent work and a join {#independence-join}

In the independent model A+ and B+ take their tokens from different ready places. Firing A+ then B+, or B+ then A+, reaches exactly the marking with both tasks running. The two paths meeting at the same marking tell us that the starts can be exchanged. To make a collector wait for both results, draw one additional transition J with inputs from A’s done place and B’s done place. If A finishes first, its token can wait for B. Only when both done places have a token can J withdraw the pair. This extra collector illustrates synchronization. The experiment itself stops with the tasks completed.

### Two requests for free slots {#shared-resource}

The shared model adds a place F, initially holding two tokens for the two free slots. A+ withdraws two and B+ withdraws one. Each task returns its slots on finishing. The task must also have the appropriate ready or running token, just as before.

| Events so far | Free slots F | What can fire next | Reason |
| --- | ---: | --- | --- |
| Both tasks ready | 2 | A+ or B+ | Either request can be granted individually |
| Choose B+ first | 1 | B− | A needs two slots and only one is left |
| Then choose B− | 2 | A+ | B has returned the borrowed slot |
| Then choose A+ | 0 | A− | A is the only task running |

At the initial marking the two starts together would require three free-slot tokens. Only two are present. The two alternatives capture uncertainty about which request gets the slots first. If a machine always grants priority to A, the model needs an arbitration rule or additional structure to enforce that decision. The two input arcs carry no such priority. Return to the [two-task experiment](#concurrency), choose “Shared permits” and raise the initial F from two to three. Does the state with both tasks running reappear?

![J synchronizes the two cycles. The state machine also satisfies free choice. In the bottom net, the transitions share only the input place on the left. Firing the upper transition puts one token in each of its two output places.](@asset/place-transition-firing/structural-classes.en.svg)

## From a trace to a reachability graph {#reachability}

A firing **trace** shows what can happen along one set of choices. To ask whether *some other choice* can leave work stuck, start at the initial marking and enumerate all enabled transitions and their successor markings. Draw one vertex per distinct marking and a directed edge labeled with the firing between each pair. The result is the **reachability graph**. A circle in the Petri net stands for one place. A vertex in the reachability graph describes all the places at once. If the exploration reaches a known marking again, its outgoing edges can be reused. [Murata, §IV, behavioral properties and reachability](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf)

In the independent model, each task has three states and all nine pairs are reachable. Lay them out in a square, choosing the row by A’s state and the column by B’s. Each step advances one task by a single position. A complete trace takes four steps, two belonging to A and two to B. Choosing two positions out of four for A gives six complete traces. With the initial F set back to two, sharing the slots removes the square where both tasks are running. Eight markings remain. To finish, either all of A must happen before B starts, or all of B before A starts.

This small grid shows the cost of listing states. A net for $n$ independent three-stage tasks can repeat the same three places and two transitions $n$ times. Its reachability graph has $3^n$ vertices. An unbounded queue can produce infinitely many distinct markings if a producer can keep writing without limit. Asking whether the queue can *ever contain at least ten items* is a **coverability** question. Asking whether it can contain *exactly ten*, with every other place at a particular count as well, is a reachability question. Covering a marking permits extra tokens.

## Safety, deadlock and liveness {#properties}

### Bounds and conserved quantities {#boundedness}

A place is $k$-bounded if no reachable marking puts more than $k$ tokens there. If every place is bounded by one, the net is **safe**. In our example A is always in exactly one of its three states. A+ and A− move a token between these places, so the sum of their token counts stays at its initial value of one. Because the counts cannot be negative, each place separately must be safe. The shared model as a whole is bounded. It is not 1-bounded because F can hold two tokens.

A more informative conservation relation is $F+2A_{run}+B_{run}=2$, where the symbols denote place counts. B+ reduces F by one and adds one running token for B. Inspecting each of the other three transitions shows that it too preserves the weighted sum. A vector of place weights with this property is a **place invariant**, or **P-invariant**. Here it also proves that both tasks cannot run at once. If each running place held one token, the sum would already be at least three, even with no free slot left.

### Successful termination and unintended deadlock {#liveness}

In the missing-return model, A− moves A from running to done and forgets to return its two slots. After just A+ and A−, A is done, B is still ready and F is empty. No transition can fire, although work is unfinished. Starting with B+ and B−, then firing A+ and A−, instead allows both tasks to finish. Testing only the successful task order misses the dead end reachable from the same initial marking. The original conservation relation pinpoints the offending firing. Its left-hand side drops from two to zero at A−. In the [two-task experiment](#concurrency), choose “Lost permits” to reproduce both paths.

Having no enabled transition is a property of a marking. Whether it constitutes an error depends on the intended outcome. The legitimate end of a one-shot job also has no successor. A suitable property here is that from every reachable marking there is a path to both tasks completed and all slots returned. For a continuing service, a different question is **liveness**. A transition is live if from every reachable marking it is possible to continue in a way that eventually enables it to fire; a net is live when all its transitions are live. This leaves open whether a particular scheduler might keep choosing other enabled work forever. [Murata, §IV, liveness](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf)

## What the matrix can establish {#state-equation}

Give each place a row, each transition a column, and define $C=Post-Pre$. Each column gives the net change at the places for one firing. For the shared model, read these three rows directly off the arcs.

| Row of $C$ | A+ | A− | B+ | B− |
| --- | ---: | ---: | ---: | ---: |
| F | −2 | +2 | −1 | +1 |
| A running | +1 | −1 | 0 | 0 |
| B running | 0 | 0 | +1 | −1 |

Multiply the rows by one, two and one respectively and add them. The result is zero in every column. This is the preceding conservation proof written as a row calculation. Suppose a firing sequence uses each transition $t$ a total of $x_t$ times, collected in a column vector $x$. Its final marking must satisfy the state equation $M=M_0+Cx$. A legal run that finishes both jobs fires each of the four events once. F returns to two, and both running places return to zero. Including the omitted rows in the matrix also reveals where the two ready tokens went; each has moved to a done place.

Finding a nonnegative integer solution for $x$ does not in general exhibit a firing sequence. Consider a gate with an item waiting, no completed items and no key. Its only transition takes one waiting item *and a key*, then produces a completed item and returns the key. The net change in the key place is zero. According to the state equation, a firing count of one would process an item while leaving the key count at zero. Inspect the enabling condition and there is no first firing at all. Subtracting the input and output arcs hid the need to borrow a key. [Hujsa et al., when state-equation solutions correspond to reachable markings](https://arxiv.org/abs/2006.05600)

## Modeling a dataflow operation {#dataflow-mapping}

### Ready operands and backpressure {#single-slot}

Draw the input positions of an adder as places p and q, and its result position as r. A token means one operand is present at a position. Addition t withdraws one token from each input and produces one output. From $(p,q,r)=(1,1,0)$ it reaches $(0,0,1)$. Suppose the upstream operators supply both inputs again before the consumer takes the old result. With unrestricted place capacity, r can grow from one token to two. A single-slot output arc in the elementary dataflow machine has nowhere to put that second result. [Dennis and Misunas, enabling conditions in the elementary processor](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

Introduce a place f for the complementary, empty slot. Initially f has one token and r is empty. Transition t needs p, q and f. A consumer c takes one token from r and puts one back in f. The net now preserves $r+f=1$.

| Event | p | q | r | f | What does the next production need? |
| --- | ---: | ---: | ---: | ---: | --- |
| Both inputs have been refilled, old result occupies slot | 1 | 1 | 1 | 0 | An empty slot |
| Downstream c takes the result | 1 | 1 | 0 | 1 | All conditions hold; both inputs remain in place |
| Producer t fires | 0 | 0 | 1 | 0 | Inputs and an empty slot |

![Watch two input pairs arrive. Inspect the full output and the returned free slot.](@asset/place-transition-firing/steps.en.html?instance=place-transition-firing)

This is one model of **backpressure**. An occupied result slot stops production even when the operands have arrived. A hardware acknowledgement of free capacity travels from consumer back to producer. It grants permission to reuse a slot; the computed value travels forward. If several cycles must pass before the acknowledgement arrives, a faithful timing model also needs a state for the permission in transit. [Empty-slot acknowledgement in a static dataflow model](../information_15c41029b68a/index.en.md)

### What token counts leave out {#values-and-tags}

One token at each input tells the ordinary net that the adder has two operands. It cannot distinguish the pair 2 and 3 from the pair 7 and 9. Omitting values is convenient when checking that a buffer cannot overflow. To check that the sum is five, values have to enter the model. If two loop iterations can be in flight together, it also matters which inputs belong to the same iteration.

Suppose the left channel delivers (iteration 0, value 2), then (iteration 1, value 7). The right channel delivers (iteration 1, value 9) first. The counts say there are two operands on the left and one on the right. The ready operation is iteration 1’s $7+9$. Pairing the earliest value 2 with 9 would mix distinct iterations. Even after attaching values to tokens, a model must specify how matching works and whether a channel provides strict FIFO delivery or permits lookup by tag. These choices describe actual mechanisms of the machine being studied. [Tagged-token dataflow](../information_7dcd7d4b290e/index.en.md)

### How much buffer space do fixed-rate actors need? {#rates-and-capacity}

Some dataflow graphs specify how many items an actor produces or consumes per firing. Represent a queue by a place, and use weighted arcs to count writes and reads. Suppose P repeatedly appends a batch of two items and C removes a batch of three. Starting with an empty queue, the smallest positive counts that return the queue to empty over a period are three firings of P and two of C, since $2×3=3×2$. These counts do not specify their order. [Lee and Messerschmitt, the topology matrix and scheduling of synchronous dataflow graphs](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf)

| Firing order from an empty queue | Occupancy after each firing | Peak capacity required |
| --- | --- | ---: |
| P, P, P, C, C | 2, 4, 6, 3, 0 | 6 |
| P, P, C, P, C | 2, 4, 1, 3, 0 | 4 |

Would three slots suffice if P had to reserve both output slots before writing? After the first P there are two items waiting and only one free slot. The next P needs another free slot, while C needs another item. Neither can fire. The second row is a repeatable schedule with four slots, yet with three the same balanced counts cannot even complete a first period. This argument assumes fixed rates and atomic batch reads and writes. A producer that can split its two writes into separate events would need different transitions. [Synchronous dataflow (SDF)](../information_b080508f595a/index.en.md)

## Choosing an extension for a specific question {#extensions}

**Colored Petri nets.** A color is a typed data value. Tokens at the inputs of the adder can carry (iteration, operand). Arc expressions at both inputs can bind the *same* iteration variable, and an expression on the output can compute the sum and attach that iteration. When (1,9) arrives on the right, the compatible binding on the left is (1,7). A finite set of tags could instead be represented by separate groups of ordinary places, but a large set of iterations makes such a diagram unwieldy. The color sets, arc expressions and allowed variable bindings are parts of the specification. [Jensen, a definition and worked examples of colored nets](https://cs.au.dk/fileadmin/site_files/cs/research_areas/centers_and_projects/cpn/An_Introduction_to_the_Practical_Use_of.pdf)

**Timed nets.** The traces above establish that borrowing a slot precedes returning it. They assign no duration to the computation. In a model with timed tokens one could stamp a result with an earliest availability time three cycles after the task starts. Whether its consumer may take it depends on the model clock. If the machine reserves an output slot on startup and releases it on completion, the resource reservation must span that interval as well. A reachability graph for an untimed net cannot by itself give a throughput in items per second. [CPN Tools, timed and untimed simulation](https://cpntools.org/)

**Workflow nets.** To model a request from arrival to completion, a workflow net has a designated entry place and exit place, with every node on a path between them. Classical soundness asks that proper completion remain possible from every reachable marking, that reaching the exit leave no unfinished work elsewhere, and that each transition be usable in at least one execution. If a parallel review declares a request complete after just one reviewer finishes, the other branch can leave a token still in progress. The intended business condition has become a statement about reachable markings. [Van der Aalst et al., soundness of workflow nets](https://link.springer.com/article/10.1007/s00165-010-0161-4)

For a hardware model, it helps to write down the claim to be checked first. “Two multipliers can never obtain the same physical slot” suggests starting with an invariant of an ordinary net. “The two products from a single iteration meet at the same adder” requires tags and a matching rule. “Delaying the consumer by two cycles reduces throughput” also requires time and a count of items that can be in flight. The same machine calls for different levels of detail depending on the question.
