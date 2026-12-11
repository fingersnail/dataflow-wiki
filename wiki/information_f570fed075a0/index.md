---
kb_id: information_f570fed075a0
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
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

**Kahn 过程网络**（也称 Kahn 进程网络，英文 Kahn process network，简称 KPN）描述多个顺序程序如何共同处理数据流。一个进程可以先算、另一个可以晚些运行，但只要给定相同的输入序列，读者在每条输出通道上就应看到相同次序的值。Gilles Kahn 在 1974 年给出了实现这一性质的通信规则，以及用流方程解释有反馈网络的方法。[Kahn，原论文](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf)

## 进程、通道和读写规则

节点是能保存局部状态的顺序进程。边是一条单向、单写者、单读者的先入先出队列（FIFO）。写入把值放到队尾。抽象通道容量无界，因此即使接收者暂停，写者也可以继续运行。读操作从程序指定的通道取走队首。若通道为空，进程停在这一条指令，局部变量、下一条指令和其他队列都保留原状。[Kahn，通信原语](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf#page=1)

例如，合并进程反复执行“读 X 一项，送到输出；读 Y 一项，送到输出”。给 X 输入 1、2，给 Y 输入 10、20，即使全部 Y 值先到达，合并器仍然会先等 X，输出 1、10、2、20。也可以让程序先读一个布尔值，再依据该值决定要读 X 还是 Y。两种程序的读通道都由已有的值和内部状态决定。[Lee 与 Parks，进程与合并器](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=4)

若把规则换成“查看哪个队列有值，从先到的队列取一项”，同样的两个输入流就可能让 1 或 10 出现在输出首位。队列暂时为空是调度和传输造成的瞬间状态。允许程序据此改选输入，就给了它观察到达时间的途径。把时钟、随机数或共享可变内存当作进程的隐含输入，也会改变“输入决定输出”的前提。[Lee 与 Parks，非确定性合并](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=9)

## 反馈如何得到确定的流

这里的**流**可以是有限或无限的值序列。把 `[1,2]` 写成 `[1,2,3]` 的**前缀**，表示截至目前已经知道前两个值。进程继续读取后，可以产生更多输出，但不能改写已经送出的前缀。连续性进一步保证，每段有限的输出前缀都可以由各输入的某段有限前缀确定。于是可以从空流出发，逐步延长各条边上已知的前缀。[Kahn，流的语义](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf#page=3) · [Lee 与 Parks，前缀序和不动点](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=5)

设一个进程先输出 1，再循环执行“从反馈通道取一项，加 1 并输出”。分发进程把每个输出分别写到反馈和观察两个通道。第一枚 1 无需读取就能产生，反馈回来才有 2，依此可得 3、4……。用流方程写就是 `S = [1] 接上 map(加一, S)`。从空前缀依次得到 `[] → [1] → [1,2] → [1,2,3]`。所有这样能推出的值组成方程在前缀序下的**最小不动点**。删除最先输出 1 的动作，所有进程都先等输入，结果就是空流。方程描述的确定性允许这样的等待。要实际产生可推出的每项结果，调度还须让可继续的进程获得运行机会。

## 有限队列如何改变执行

看下面一对只交换一批数据的进程。X 从 P 指向 Q，Y 从 Q 指向 P。P 依次写 X 两次（1、2），再读 Y 两次。Q 依次写 Y 两次（10、20），再读 X 两次。初始队列为空。先连续调度 P，在无界模型中它会完成两次写，然后停在对 Y 的第一次读。此时 Q 仍能写 Y。换成先调度 Q，先等输入的进程变了，P 和 Q 最终读到的序列相同。

![选择无界或单槽队列，逐步比较一次空读与一次满写。](@asset/kahn-two-fifos/steps.zh.html?instance=kahn-two-fifos)

| 运行条件 | 关键一步 | 结果 |
| --- | --- | --- |
| 无界，从 P 开始 | P 写两项，尝试读空 Y | Q 写 Y 后，P 的读可以完成 |
| 每条通道一个槽 | P、Q 各写第一项，再尝试第二次写 | X=[1]、Y=[10]，双方都不能到达自己的读指令 |
| 每条通道两个槽 | 双方完成第二次写，再各读两项 | P 得到 10、20，Q 得到 1、2 |

第二行出现**人工死锁**，因为实现让进程在满队列上等待空位，增加了一种阻塞条件。对照另一个程序，两边都先读、再把读到的值加 1 发给对方。两队列起初为空时，即使容量无界也无法启动。先在 X 放一枚 1，Q 就能读到 1 并向 Y 写 2，P 再读 2 并向 X 写 3。以下实验可以切换这三种初始条件，并查看每个进程正等待哪一条指令。[Lee 与 Parks，有界执行与调度](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

![逐条调度 P、Q，对照满写等待、空读等待和带初值的反馈。](@asset/kahn-two-fifos/lab.zh.html?instance=kahn-two-fifos-lab)

## 与同步数据流和处理器的关系

KPN 把“这段程序产生什么流”与“机器何时运行它”分开。软件可用可暂停的任务和内存队列实现进程。硬件可用状态机保存程序位置，用 FIFO 存放在途值。队列分配、背压、进程唤醒以及调度公平性都需要实现者处理。两个槽能解开上面的写阻塞，却不保证任意网络都能在固定容量下运行。[Lee 与 Parks，执行模型](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

若每个节点由反复触发的动作构成，而且每次动作从各端口读取、写入的数量事先固定，就可以进一步用[同步数据流](../information_b080508f595a/index.md)推算调度。一条“读一个整数 n，再从第二个端口读 n 项”的一般 Kahn 进程仍然能确定输出，但一次工作的输入数量随值变化，无法直接把这段工作写成固定速率的 SDF 节点。
