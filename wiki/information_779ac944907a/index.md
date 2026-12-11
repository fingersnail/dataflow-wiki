---
kb_id: information_779ac944907a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:22:56Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:22:56Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf
    - https://www.cs.cmu.edu/afs/cs/academic/class/15740-f19/www/papers/arvind90.pdf
  related: ["information_e0b6d771e85a"]
  derived_from: []
  supersedes: []
---

# I-structure

I-structure 是一种允许增量填充的数据结构。生产者先分配一组空元素并交出引用，随后为每个元素定义一次值。消费者可以提前请求某个元素；若该元素还空着，系统暂存读请求，等写入发生后再把值送给请求者。另一个下标可以独立填充或读取。[Arvind、Nikhil 与 Pingali，*I-structures: Data Structures for Parallel Computing*](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf)

## 先读后写时，谁在等待？

设数组的第 i 个槽刚被分配，A、B 是需要该元素的两个后续运算。两次读取都携带地址和各自的回复目的地。在 MIT 标记令牌机器的描述中，元素可处于 absent、waiting 或 present 状态。第一次未命中把槽标为 waiting 并记下目的地；第二次读取把自己的目的地加入待回复集合。等待的是这两个依赖值的后续运算，其他可运行的工作仍能继续。[Arvind 与 Nikhil，I-Structure Storage 及图 7](https://www.cs.cmu.edu/afs/cs/academic/class/15740-f19/www/papers/arvind90.pdf#page=7)

![两次读同一个空元素，再写入 7。观察待回复名单何时清空、晚到的第三个读者获得什么值。](@asset/istructure-deferred-read/steps.zh.html?instance=istructure-deferred-read)

| 事件 | 槽 i | 待回复 | 发出的回复 |
| --- | --- | --- | --- |
| 分配数组 | 空 | — | — |
| A 请求读 i | 等写入 | A | — |
| B 也请求 i | 等写入 | A, B | — |
| 生产者写 7 | 已填 7 | — | A=7, B=7 |
| C 再读 i | 已填 7 | — | C=7 |

生产者为 i 写 7 时，系统保留 7，并向等候的 A、B 各发一份值。图中合并展示写入与发出回复；网络到达先后不影响读出的数。C 在填充之后读同一槽，也得到 7。再次为 i 定义另一个值违反单次写入规则；用“是否已经填好”来决定程序输出也会暴露到达时序。单次写入与延迟读取共同让多个读者可以依赖同一个定义。[I-structures 原论文](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf)

## 与每次更新都构造一个数组值有何区别？

设长度为 4，只差位置 i 的值。朴素的不可变数组更新可以分配新数组，将其余三个元素复制过去，再为 i 放入 7；旧数组仍代表旧值。共享或编译优化可以降低复制代价。I-structure 的读者从一开始就指向同一个部分填充对象，生产者只为 i 给出其首次定义；该写入不能把一个已定义的旧值更新为新版本。若读者需要整个数组的全部元素，则仍须等最后一个所需元素到达。[VAL 数组构造和逐元素映射](../information_e0b6d771e85a/index.md)
