---
kb_id: information_f570fed075a0
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:20:02Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:18:54Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf
    - https://ptolemy.berkeley.edu/publications/papers/95/processNets/
  related: ["information_b080508f595a"]
  derived_from: []
  supersedes: []
---

# Kahn 过程网络

Kahn 过程网络用有向的先入先出通道（FIFO）连接按自身程序顺序运行的进程。每条通道有一个写者和一个读者。在经典抽象模型中，写入无界通道可以继续；读取指定的空通道时，进程停在该条读操作，直到有值到达。固定输入和确定性进程决定通道上可产生的值序列。[Gilles Kahn，*The Semantics of a Simple Language for Parallel Programming*](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf#page=1)

## 进程内次序与跨进程通道

进程保存自己的程序位置和局部状态。每条通道连接一个写者和一个读者，读取由程序指定。读取空通道会暂停该进程；后来到达的令牌允许它完成同一条读指令。确定性进程只经这些通道通信时，同一输入历史决定每条通道的输出历史。调度器可以改变两个写入在墙钟上的先后。[Kahn，§1](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf#page=1)

## 实现死锁与通道容量

下面的两条程序都先写两次，再从对方通道读两次。给每条通道一个槽时，两方会在第二次写时互等空间；调度任一方都无法走到读指令。给两条通道各两个槽即可跑完这一批。扩大容量消除了本例的写阻塞，不能据此推出任意过程网络都有固定内存上界。若先让 Q 单独运行到第一次读且 X 为空，它才会等 P。[Lee 与 Parks，对有限内存调度的讨论](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

![执行进程的下一条读写](@asset/kahn-two-fifos/lab.zh.html?instance=kahn-two-fifos-lab)

容量 1，依次点 P、Q、P、Q，X=[1]，Y=[10]。把容量加到 2，再分别执行第二次写和四次读，P 得 [10,20]，Q 得 [1,2]。

## 等待空通道时，另一个进程还能做什么？

让 X 从 P 指向 Q，Y 从 Q 指向 P。P 按顺序执行 `write(X,1), write(X,2), read(Y), read(Y)`；Q 执行 `write(Y,10), write(Y,20), read(X), read(X)`。两条通道起初为空，每次读只取一枚。先让 P 连续运行，它可以写完两次，随后在 Y 上等待。Q 无须等 P 读到值才能写 Y，因而可以解除这个等待。

![从相同的空队列开始，选择无界或单槽通道，找出进程停在哪一条读写操作上。](@asset/kahn-two-fifos/steps.zh.html?instance=kahn-two-fifos)

| 事件 | X（P→Q） | Y（Q→P） | 观察 |
| --- | --- | --- | --- |
| 起点 | ∅ | ∅ | — |
| P 写 X 两次 | 1, 2 | ∅ | — |
| P 读空 Y | 1, 2 | ∅ | P 等 Y |
| Q 写 Y 两次 | 1, 2 | 10, 20 | — |
| 双方都完成两次读 | ∅ | ∅ | P: 10, 20 · Q: 1, 2 |
| 容量 1，各写一次 | 1 | 10 | — |
| 两次写都被挡住 | 1 | 10 | 两者等空位 |

若改让 Q 先运行，先等待的是 Q，最终 P 仍依次读到 10、20，Q 仍读到 1、2。每个进程遵守自己的顺序；写入同一通道的次序由其唯一写者决定，读者取队首。这里没有对空队列做非阻塞测试，也不按谁先到就改选另一个输入。这是确定性成立的关键约束。确定性本身不保证所有网络都能前进，例如互相先读、没有初始数据的两个进程可以都停住。[Lee 与 Parks，*Dataflow Process Networks*](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

## 每个 FIFO 只有一个槽时会怎样？

回到起点，保持两个进程的程序完全相同，改用满时阻塞写入的单槽队列。P 写 1，Q 写 10，接下来 P 要写 2，Q 要写 20。两个写者都在等空位，却只有排在各自第二次写之后的读才能腾位置。这是**有限缓冲引入的死锁**。在本例中给两条通道各两个槽就足够；任意 Kahn 网络能否以给定内存运行还需要单独分析。[Lee 与 Parks，关于有界存储执行的讨论](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

在同步数据流中，编译器还能利用每次固定的读写数量推导重复次数。一般 Kahn 进程只承诺遵守自己的程序；下一步读取哪条指定通道可以取决于已经读到的值。[固定速率如何导出周期调度](../information_b080508f595a/index.md)
