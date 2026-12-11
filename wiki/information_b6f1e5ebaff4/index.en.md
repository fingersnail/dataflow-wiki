---
kb_id: information_b6f1e5ebaff4
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:28:08Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:26:40Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.sciencedirect.com/science/article/pii/S1877050914002932
  related: ["information_b080508f595a"]
  derived_from: []
  supersedes: []
---

# The COStream Language

A COStream operator puts its computation in a `work` block. Its windows specify how many stream items it can inspect, how many it actually removes and how many it produces. Directed streams connect operators, giving the compiler rates to use in scheduling. A pipeline feeds one stage’s output to the next. A splitjoin distributes a stream among branches and recombines their outputs according to a specified rule. [Wei et al., *A Dataflow Programming Language and Its Compiler for Streaming Computing*, language example and Fig. 1](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## Startup fill and steady-state consumption

The width determines when the actor first has a complete view. The stride determines how many old positions it releases. With width w and stride s, where 1≤s≤w, k≥1 firings from an empty stream need at least w+(k−1)s samples. Exactly that many leave w−s samples, too few for another firing. Equal width and stride give disjoint windows. This actor emits one sum per window even when adjacent windows share samples. [Wei et al., window declarations and compilation](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## Branch backlog and observable output order

The experiment groups duplication and both arithmetic operations into one action. Each branch has its own queue, so two window firings can leave two results on each side. Each join action removes just the head of the designated queue before advancing the turn. Branch execution time and visible stream order are therefore distinct. A finite implementation also needs space for each distribution; this model gives both lanes room.

![Experiment: overlapping windows and a cyclic join](@asset/costream-window-splitjoin/lab.en.html?instance=costream-window-splitjoin-lab)

With width 2 and stride 1, send 1, 2, 4. Two sums pop 1 and then 2, leaving [4]. The identity queue holds [3,6] and the negated queue [−3,−6]. Four join actions deliver [3,−3,6,−6]. With stride 2, the first window leaves only 4, so the next sum waits for a fourth sample.

## Why inspect two values but consume only one?

Let I and O carry records with an integer field x. The operator body below uses the COStream window notation. Supply 1, 2, 4 and 8, and sum each adjacent pair. The first firing sees 1 and 2 and produces 3. Moving the window by one retains 2 for the next firing.

```text
work   { O[0].x = I[0].x + I[1].x; }
window { I sliding(2,1); O tumbling(1); }
```

Follow the window operator with a splitjoin. A duplicate splitter sends each sum to both branches. Both pop one and push one; the first passes the value through and the second negates it. A roundrobin(1,1) joiner takes from the identity branch first and the negation branch second. A negation that finishes early must still wait for its turn at the output. Each frame below summarizes one group of operations, without imposing a hardware cycle schedule.

![Supply successive samples and inspect the overlapping window, both branch values and the joined order.](@asset/costream-window-splitjoin/steps.en.html?instance=costream-window-splitjoin)

| Step | Window | Sum | Branch values | Output so far |
| --- | --- | --- | --- | --- |
| Only 1 is present | 1 | — | — | ∅ |
| Window [1,2] | 1,2 | 3 | 3, −3 | 3, −3 |
| Window [2,4] | 2,4 | 6 | 6, −6 | 3, −3, 6, −6 |
| Window [4,8] | 4,8 | 12 | 12, −12 | 3, −3, 6, −6, 12, −12 |

## How can the rates and boundary cases be checked?

Once the window fills, each firing peeks at two items, pops one and pushes one. Each sum feeds one firing of each branch. One round of the joiner consumes one item from each branch and outputs two. Four inputs give only three complete windows because the final 8 has no right neighbour. The minimal Python reference below checks the values and join order. A COStream compilation also involves graph expansion, partitioning and code generation.

```python
xs = [1, 2, 4, 8]
y = [a + b for a, b in zip(xs, xs[1:])]
print([item for n in y for item in (n, -n)])
```

Replacing the duplicate splitter with a round-robin splitter would send each sum to just one branch, changing the rates and the required join schedule. [Deriving a schedule from production and consumption rates](../information_b080508f595a/index.en.md)
