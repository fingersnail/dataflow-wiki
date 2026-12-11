---
kb_id: information_779ac944907a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:22:56Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:21:06Z'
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

I-structure 允许生产者在数组还有空槽时就把引用交给读者。每个槽**至多写入一次**。读者可以立即请求一个尚未定义的槽。如果一直没有人写它，这个读请求就一直等待，读者得不到默认值。其他槽仍可独立填充或读取。[Arvind、Nikhil 与 Pingali，§5.1.2–5.1.4](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19)

## 描述符、元素地址与回复目的地

数组的描述符标识一组槽。消费者取得描述符和下标便可构造取数请求，不必等整个数组就绪。请求中的地址选择元素，另一个字段指出回复应送到哪次运算。两个消费者请求同一地址可以有两个不同目的地；存储系统必须分别保留它们，才能让两个后继都继续。[Arvind 与 Nikhil，§III.C](https://www.cs.cmu.edu/afs/cs/academic/class/15740-f19/www/papers/arvind90.pdf#page=7)

## 元素级同步、空间开销和无法完成的读

一个慢元素只拖住依赖它的运算。提前读同一个空槽 k 次会积累 k 个回复目的地；填入一个值可释放这些读者，也带来 k 次回复的通信工作。若两个生产者都先读对方尚空的槽，再打算定义自己的槽，两者可能永久等待。单次定义约束可以防止读到不同版本，却不能保证生产者最终完成。[Memo 269，§5.1](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19)

![向两个独立槽发出读写请求](@asset/istructure-deferred-read/lab.zh.html?instance=istructure-deferred-read-lab)

R1、R2 先读槽 1。向槽 2 写 0，再让 R3 读槽 2，只有 R3 得到 0。向槽 1 写 7 后才发出 R1=7、R2=7。再次写 7 或写 8 都违规。实验允许复位后重试。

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

首次写入 7 后，槽 i 进入已填状态（present）。控制器向 A、B 各发出一份值为 7 的回复，稍后来读的 C 也得到 7。图中显示的是发出回复的时刻，各回复的到达时刻可以不同。槽已填时，任何第二次写入都是运行时错误，包括再写一次 7 或改写为 8。[Memo 269，§5.1.2，印刷页 16–17](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19)

存储控制器检查槽的状态，决定记录回复目的地还是立即发出回复。Id 程序可以请求元素的值，却没有测试槽是否为空、等待写入或已填并据此分支的操作。因此程序无法根据“A 正在等待”选择另一种输出。[Memo 269，§5.1.3–5.1.4](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19)。[Arvind 与 Nikhil，§III.C 图 7](https://www.cs.cmu.edu/afs/cs/academic/class/15740-f19/www/papers/arvind90.pdf#page=7)

## 与每次更新都构造一个数组值有何区别？

取四个位置，按 1 至 4 编号，令 i=2。破折号表示该槽尚未定义。[Memo 269，§3.2，不可变数组更新](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=8)

| 读取位置 i | 不可变数组更新 | I-structure 首次写入 |
| --- | --- | --- |
| 写入前 | 旧数组为 `[4,2,6,1]`，从旧引用读 i 得 2。 | 读者共享 `[4,—,6,1]`，提前读 i 的请求挂起。 |
| 提供 7 | 朴素实现把其余三项复制到新数组，在新数组的位置 i 放入 7。 | 生产者把 7 填入空槽，控制器向等待的读者回复 7。 |
| 写入后 | 旧引用仍读到 2，新引用从 `[4,7,6,1]` 读到 7。 | 从同一引用再读 i 得 7，这个槽只接受了这一次定义。 |

不可变更新产生两个数组值。实现可以共享存储或由编译器优化，省去部分复制，同时保留两个值的语义。I-structure 示例从头到尾只有一个数组。读者若需要其中多个元素，就要等到每个所需元素都有值。[VAL 数组构造和逐元素映射](../information_e0b6d771e85a/index.md)
