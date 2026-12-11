---
kb_id: information_b6f1e5ebaff4
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:28:08Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:41:08Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1016/j.procs.2014.05.116
    - https://github.com/DML308/COStream/blob/4f7cd2d3c00e504fbee12d03204fb1121f844674/src/ANSI-C.y#L591-L650
  related: ["information_b080508f595a"]
  derived_from: []
  supersedes: []
---

# The COStream Language

COStream connects operators with directed streams. An operator’s `init` block runs once when its instance is initialized. Its `work` block performs one repeatable firing. The `window` declaration specifies how many items a firing may inspect, removes and produces. In the moving-average operator in Fig. 1, neighboring firings share input samples. [Wei et al., *A Dataflow Programming Language and Its Compiler for Streaming Systems*, §3.2 and Fig. 1](https://doi.org/10.1016/j.procs.2014.05.116)

## Startup fill and steady-state consumption

The width determines when the actor first has a complete view. The stride determines how many old positions it releases. With width w and stride s, where 1≤s≤w, k≥1 firings from an empty stream need at least w+(k−1)s samples. Exactly that many leave w−s samples, too few for another firing. Equal width and stride give disjoint windows. This actor emits one sum per window even when adjacent windows share samples. [Wei et al., window declarations and compilation](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## Branch backlog and observable output order

A window firing sends one copy of the sum to each branch’s input queue. Finish identity or negation separately to move its result to that branch’s output queue. The join reads the head of the branch whose turn it is. If that queue is empty, a read attempt leaves the other queue and the turn unchanged. The experiment gives each queue enough storage.

![Experiment: overlapping windows and a cyclic join](@asset/costream-window-splitjoin/lab.en.html?instance=costream-window-splitjoin-lab)

With width 2 and stride 1, send 1 and 2, then fire the sum. Each branch receives 3. Finish negation first and try the join: identity is empty, −3 stays queued, and nothing is delivered. Finish identity, then take twice to obtain 3 followed by −3. Sending 4 and then 8 forms two more windows and yields [3,−3,6,−6,12,−12]. Finishing identity first in each window gives the same sequence.

## Why inspect two values but consume only one?

Let I and O carry records with an integer field x. The operator body below uses the COStream window notation. Supply 1, 2, 4 and 8, and sum each adjacent pair. The first firing sees 1 and 2 and produces 3. Moving the window by one retains 2 for the next firing.

```text
work   { O[0].x = I[0].x + I[1].x; }
window { I sliding(2,1); O tumbling(1); }
```

On input I, `sliding(2,1)` retains the second item for the next firing. On output O, `tumbling(1)` gives each firing exactly one output position. Successive output windows do not overlap. [Wei et al., §3.2 and Fig. 1](https://doi.org/10.1016/j.procs.2014.05.116)

In the teaching example a pipeline feeds these sums into a splitjoin. For each sum, `split duplicate();` supplies one copy to identity and one to negation. With the branches declared in that order, `join roundrobin(1,1);` reads one identity result, then one negation result. For the first sum, a negation result of −3 can therefore wait in its queue until the join reads 3 from identity. [COStream compiler grammar for split and join, lines 591–650](https://github.com/DML308/COStream/blob/4f7cd2d3c00e504fbee12d03204fb1121f844674/src/ANSI-C.y#L591-L650)

![Supply successive samples and inspect the overlapping window, both branch values and the joined order.](@asset/costream-window-splitjoin/steps.en.html?instance=costream-window-splitjoin)

The next two rows after the input 1 are alternative first completions. Both paths meet at “Both branches have finished”.

| Action | Window | Sum | Queued: identity / negate | Next read | Output so far |
| --- | --- | --- | --- | --- | --- |
| Only 1 is present | 1 | — | — / — | Identity | ∅ |
| Negation finishes first | 1, 2 | 3 | — / −3 | Identity | ∅ |
| Identity finishes first | 1, 2 | 3 | 3 / — | Identity | ∅ |
| Both branches have finished | 1, 2 | 3 | 3 / −3 | Identity | ∅ |
| Identity consumed | 1, 2 | 3 | — / −3 | Negate | 3 |
| First window joined | 1, 2 | 3 | — / — | Identity | 3, −3 |
| Window [2,4] | 2, 4 | 6 | — / — | Identity | 3, −3, 6, −6 |
| Window [4,8] | 4, 8 | 12 | — / — | Identity | 3, −3, 6, −6, 12, −12 |

## How can the rates and boundary cases be checked?

Once the window fills, each firing peeks at two items, pops one and pushes one. Each sum feeds one firing of each branch. One round of the joiner consumes one item from each branch and outputs two. Four inputs give only three complete windows because the final 8 has no right neighbour. The minimal Python reference below checks the values and join order. A COStream compilation also involves graph expansion, partitioning and code generation.

```python
from collections import deque

def simulate(order):
    samples = [1, 2, 4, 8]
    queues = [deque(), deque()]
    turn = 0
    output = []
    for left, right in zip(samples, samples[1:]):
        total = left + right
        for branch in order:
            queues[branch].append(total if branch == 0 else -total)
            while queues[turn]:
                output.append(queues[turn].popleft())
                turn = 1 - turn
    return output

assert simulate((0, 1)) == simulate((1, 0))
print(simulate((1, 0)))
```

Replacing the duplicate splitter with a round-robin splitter would send each sum to just one branch, changing the rates and the required join schedule. [Deriving a schedule from production and consumption rates](../information_b080508f595a/index.en.md)
