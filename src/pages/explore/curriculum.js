// Stable Wiki IDs identify readings. Titles and availability come from the public catalog.
const reading = (id, zh, en) => ({id: "information_" + id, prompt: [zh, en]});
const turn = (to, zh, en) => ({to, reason: [zh, en]});

export const routes = [
  {id:"execution", name:["机器怎样执行", "Execution"], stops:["tokens","machines","tasks"]},
  {id:"streams", name:["流怎样持续推进", "Streaming"], stops:["rates","buffers","circuits"]},
  {id:"programs", name:["程序怎样表达依赖", "Programming"], stops:["values","algorithms","services"]},
  {id:"space", name:["计算怎样映射到硬件", "Spatial computing"], stops:["placement","reuse","neural"]}
];

export const stops = {
  start: {
    name:["从一次加法开始","Start with addition"],
    question:["两个输入都到了，加法就一定能执行吗？","If both inputs have arrived, can the addition always fire?"],
    intro:["先让 2 和 3 以不同顺序到达，再把上一次的结果留在输出槽。比较这两次实验，区分输入齐备和输出可用。","Deliver 2 and 3 in either order. Then leave the previous result in its output slot. Compare the runs to distinguish ready inputs from available output space."],
    core:[
      reading("8f7096e24c31","沿输入端口看 2 和 3 怎样触发一次加法。","Follow 2 and 3 into the input ports and fire the addition."),
      reading("15c41029b68a","把结果留在单槽中，再送一对输入。","Leave the result in a single slot and deliver another pair.")
    ],
    cases:[
      reading("21ee02b49ada","用 Petri 网把一个空位也表示成触发条件。","Represent a free slot as a firing condition in a Petri net."),
      reading("fa60f4415064","交换两个就绪节点的次序，比较最终输出。","Exchange the order of two ready nodes and compare their outputs.")
    ],
    next:[
      turn("tokens","两次调用共用一个加法器，怎样避免错配？","How can two calls share an adder without mixing operands?"),
      turn("rates","把一对输入换成连续的流，队列会怎样？","What happens to the queue when inputs keep arriving?"),
      turn("values","读一个还没写入的数组元素会发生什么？","What happens when a program reads an unwritten array element?"),
      turn("placement","把相邻两个运算放在不同单元，值要走多远？","How far must a value travel between two physical units?")
    ]
  },
  tokens: {
    name:["调用与令牌","Calls and tokens"], question:["同一条边上的两个数属于哪次调用？","Which invocation owns a value on a shared edge?"],
    intro:["交错送入两次减法的操作数，观察节点怎样认出同一次调用。再让同一段图执行下一轮。","Interleave the operands of two subtractions. Watch how the node identifies a pair, then reuse the graph for another iteration."],
    core:[reading("7dcd7d4b290e","交换左右操作数的到达顺序，检查调用标记。","Swap operand arrival order and inspect invocation tags."),reading("f3de81e4ae38","沿回边跟踪一次循环，再区分递归调用。","Trace the back edge of a loop and distinguish recursive calls.")],
    cases:[reading("7b767a831781","在递归调用树中定位返回值的目的帧。","Locate the destination frame for a recursive return.")],
    next:[turn("machines","已经认得一对令牌，机器把先到的一枚放在哪里？","Where does a machine keep the first token of a pair?"),turn("values","把同样的等待问题放进数组读取。","See how waiting works when the input is an array element.")]
  },
  machines: {
    name:["匹配与存储","Matching and storage"], question:["第一枚操作数到了，处理器把它放在哪里？","Where does the processor keep the first operand?"],
    intro:["比较指令单元、匹配表和活动帧。对每一种机器，都沿着先到的值找到它等待第二个值的位置。","Compare instruction cells, matching stores and activation frames. In each machine, follow the early value to the place where it waits."],
    core:[reading("b0ee14ae2923","先沿一条结果包找到消费者的输入槽。","Follow a result packet to its consumer’s input slot."),reading("685084a79cbf","看落在同一桶中的令牌如何核对完整键。","Watch tokens in one bucket compare their full keys."),reading("8ea078700523","对照活动帧里的槽和存在位。","Compare the slot and presence bit inside an activation frame.")],
    cases:[reading("bbcd15c0fc5b","沿曼彻斯特机器的一圈流水追踪一对输入。","Follow a pair of inputs around the Manchester pipeline."),reading("3bc7ca5855eb","比较强连通块内外传递结果的方式。","Compare result delivery inside and outside a strongly connected block."),reading("1b8d03dfd49c","地址先到时，追踪仍未满足的访存顺序。","Identify the outstanding memory-order dependency after an address arrives."),reading("a5fffd06289f","比较操作数就绪与指令按序提交。","Contrast operand readiness with in-order retirement."),reading("1a7acc1e6979","追踪指令块内的结果以及块的提交。","Follow an intra-block result through to block commit.")],
    next:[turn("tasks","如果就绪的是整段工作，谁负责分派？","Who dispatches work when an entire task becomes ready?"),turn("placement","把运行时查找的目的地改成事先配置的通路。","Compare run-time destination matching with a preconfigured route.")]
  },
  tasks: {
    name:["任务调度","Task scheduling"], question:["输入已齐的任务何时能占到执行资源？","When does a ready task acquire an execution resource?"],
    intro:["先找清前驱发来的完成通知，再观察就绪队列与空闲工作线程。区分最后一次通知和实际开始执行的时刻。","Trace predecessor notifications, then inspect the ready queue and available workers. Identify the gap between the last notification and dispatch."],
    core:[reading("3dbec617f3a8","让两个生产者分别写槽、通知，再调度汇合任务。","Let both producers write and notify, then dispatch the join."),reading("d778dcca2a51","改变任务长度，看工作线程从队列领到什么。","Change task lengths and watch workers claim ready tasks.")],
    cases:[reading("5bb3e31e1f33","跟踪一项 fiber 从同步到执行。","Trace a fiber from synchronization to execution."),reading("fb15c8895d07","看编译器在哪里插入跨线程通知。","Find where the compiler inserts cross-thread notifications."),reading("1404ec9e0ebb","加载等待时，找出还能运行的 strand。","Identify a runnable strand while a load is outstanding."),reading("7972964b9d93","跟踪就绪工作怎样交给运行时。","Follow ready work into the runtime."),reading("e772171c7efe","观察工作和数据如何分配到线程与存储体。","Examine work and data placement across threads and memory banks."),reading("fda20dda993d","把搬运本身当作任务，判断何时可开始计算。","Schedule a transfer as a task and decide when computation can start.")],
    next:[turn("services","把两个生产者分到不同设备，重新检查汇合条件。","Revisit the join when its producers run on different devices."),turn("algorithms","在一个具体算法中找出可以交给线程的工作。","Find the tasks that a concrete algorithm can dispatch.")]
  },
  rates: {
    name:["流与速率","Streams and rates"], question:["生产者每次给两项，消费者每次取三项，怎样持续运行？","How can a producer of two items keep a consumer of three supplied?"],
    intro:["先看空通道上的读取如何等待，再计算一轮内生产和消费的次数，逐次检查缓冲占用。","Start with a read on an empty channel. Then balance production and consumption over one repetition and check the occupancy at each firing."],
    core:[reading("f570fed075a0","跟着两个进程观察阻塞读与 FIFO。","Trace blocking reads and FIFO order in two processes."),reading("b080508f595a","计算重复向量，用有限容量验证调度。","Compute a repetition vector and test its schedule with finite capacity.")],
    cases:[reading("b6f1e5ebaff4","在 COStream 的窗口里区分读取、移除和写入。","Distinguish window reads, pops and pushes in COStream.")],
    next:[turn("buffers","计数平衡以后，跟踪每一拍的空位。","Once the counts balance, track each cycle’s free slots."),turn("services","把通道里的等待放大到跨设备请求。","Follow a waiting input across a device boundary.")]
  },
  buffers: {
    name:["流水与缓冲","Pipelines and buffers"], question:["快的一路先到，要等谁，又会占住哪个槽？","What occupies a buffer while the faster branch waits?"],
    intro:["沿同一组输入走完各级，再同时跟踪相邻两组。在汇合处改变分支延迟，找出等待发生的位置。","Trace one group through every stage, then follow two overlapping groups. Change a branch delay and locate the waiting value at the join."],
    core:[reading("0efec724a735","逐拍比较同拍与隔拍重用单槽的交付时间。","Compare delivery times with same-cycle and next-cycle slot reuse."),reading("110200e78324","改变两支延迟，观察等待队列换侧。","Change branch delays and watch the waiting queue switch sides.")],
    cases:[reading("70ceb6861505","停止接收输出，观察硬件流水级的占用。","Stop accepting outputs and inspect the hardware pipeline stages.")],
    next:[turn("circuits","把槽的可用性变成电路上的握手信号。","Turn slot availability into a hardware handshake."),turn("reuse","相邻输入重叠时，哪些值能留在单元内复用？","Which values can stay local when adjacent inputs overlap?")]
  },
  circuits: {
    name:["握手与编译","Handshake circuits"], question:["怎样让电路在数据或下游空位未到时等待？","How does a circuit wait for missing data or downstream space?"],
    intro:["控制和数据可能经过不同的边。先辨认汇合所需的前驱与输入值，再改变缓冲容量，观察停顿怎样传播。","Control and data can follow different edges. Identify the predecessor and value needed at a merge, then change buffering and trace a stall."],
    core:[reading("300c3a7f1b02","分别跟随分支选择和数据到达多路选择器。","Trace branch selection and data separately into the multiplexer."),reading("e340c7a177fe","在回边停顿时检查 valid 与 ready。","Inspect valid and ready while the feedback path stalls.")],
    cases:[reading("4b69f42b9ecb","换一种算子划分，核对需要跨区传输的数据。","Repartition operators and inspect the resulting transfers.")],
    next:[turn("placement","把编译出的算子放到实际处理单元上。","Place the compiled operators onto physical processing units.")]
  },
  values: {
    name:["值与数组","Values and arrays"], question:["数组已创建，读取尚未写入的元素会怎样？","What happens if an array exists but its element has not been written?"],
    intro:["区分数组引用和某个元素的值。让读先于写，再从源程序找出生成这条依赖的表达式。","Distinguish an array reference from an element’s value. Issue a read before the write, then find the expression that produced this dependency."],
    core:[reading("779ac944907a","让两个请求等待同一槽，再写入一次。","Read the same empty slot twice, then write it once."),reading("3d1ca20a6d0f","沿下标、读口和部分和追踪一个循环。","Follow the index, read port and partial sum through a loop.")],
    cases:[reading("e0b6d771e85a","把元素的计算顺序和结果数组的下标对应起来。","Match computed elements to their result indices."),reading("9d62c8b87784","比较先算完的元素与按下标归位后的数组。","Compare completion order with the array in index order."),reading("97c6ab84b05b","沿根引用追踪共享的不可变数据。","Trace shared immutable data from a root reference.")],
    next:[turn("algorithms","把数组元素换成子问题，寻找可并行求值的部分。","Treat subproblems as values and look for parallel evaluations."),turn("tokens","当同一表达式被多次调用，怎样分开请求？","How are requests distinguished across invocations of one expression?")]
  },
  algorithms: {
    name:["子问题与前驱","Algorithm dependencies"], question:["候选值已经到了，它什么时候才是最终答案？","When does a candidate value become the final answer?"],
    intro:["先画出子问题所需的前驱，再推迟其中一项。比较依赖未齐时的候选值和所有前驱都完成后的结果。","List the predecessors of a subproblem and delay one of them. Compare an early candidate with the result after every required input arrives."],
    core:[reading("d05f39b18a0c","延迟一个子积，看矩阵链的最优括号何时确定。","Delay a subproduct and find when the optimal matrix-chain split is known."),reading("9147be7884a3","先推进 BFS 前沿，再逆序回传贡献。","Advance the BFS frontier, then propagate contributions in reverse.")], cases:[],
    next:[turn("services","如果消息仍在途中，谁能判定这一轮结束？","Who can declare an iteration complete while messages are in flight?"),turn("tasks","把就绪的子问题交给多个工作线程。","Hand ready subproblems to a pool of workers.")]
  },
  services: {
    name:["分布式执行","Distributed execution"], question:["生产者已经算完，远端消费者还在等什么？","What can a remote consumer still be waiting for after its producer finishes?"],
    intro:["先沿一个张量跨过设备边界，再把问题扩展到多轮计算。区分值产生、值到达和本轮可宣告完成。","Follow a tensor across devices, then extend the question to an iterative computation. Separate production, arrival and evidence that a round is complete."],
    core:[reading("acd3babec60d","改变 fetch 与设备放置，追踪真正需要的传输。","Change the fetch and device placement to identify necessary transfers."),reading("a1a9f34055b5","有反馈仍在途时，判断哪一轮可以通知完成。","Decide which notification is ready while feedback is in flight.")],
    cases:[reading("aea7d43d973b","让两个分支先后完成，检查请求是否正确汇合。","Complete the branches in different orders and inspect the request join."),reading("52a57bcafa29","跟着一条带键记录走过路由与本地合并。","Follow a keyed record through routing and local aggregation.")],
    next:[turn("reuse","把关注点从传输是否必要转到传输量有多大。","After deciding which transfers are necessary, measure their volume.")]
  },
  placement: {
    name:["空间布局","Spatial placement"], question:["把生产者和消费者放在哪里，才能缩短传值距离？","Where should a producer and consumer sit to keep transfers short?"],
    intro:["把运算、存储和有向通路对应到具体位置。先沿一条中间结果的路径，再比较拆分计算后产生的通信。","Locate the operators, storage and routes. Trace an intermediate result, then compare the communication introduced by partitioning the work."],
    core:[reading("cc296ca4cbba","沿着处理单元之间的通路追踪中间值。","Trace an intermediate value between processing units."),reading("c19e14919cf8","改变步幅，看访问怎样落到各存储体。","Change the stride and see how accesses land in memory banks.")],
    cases:[reading("30f0016dda22","把一个科学计算核映射到处理单元。","Map a scientific kernel onto processing units."),reading("5554677e7292","辨认节点间数据依赖和节点内指令次序。","Distinguish inter-node dependencies from instruction order within a node."),reading("45307440b56b","跟踪一个 wavelet 的路由及其触发的任务。","Trace a wavelet’s route and the task it activates.")],
    next:[turn("reuse","位置确定后，怎样让同一份数据少搬几次？","Once placement is fixed, how can one value serve more uses?"),turn("circuits","看一条物理通路怎样响应下游停顿。","See how a physical channel responds to a downstream stall.")]
  },
  reuse: {
    name:["阵列与复用","Arrays and reuse"], question:["同一个乘加，为什么换种排布就能少搬数据？","How can the same multiply-add require fewer transfers?"],
    intro:["跟着一个权重和一个部分和走过相邻单元。改变循环顺序或分块大小，分别数运算次数和跨边界搬运次数。","Follow one weight and one partial sum between neighbors. Change loop order or tile size and count operations separately from transfers."],
    core:[reading("81ae033038de","逐拍追踪两个矩阵元素相遇的位置。","Follow matrix elements to the cell and cycle where they meet."),reading("58c9ae604153","交换循环次序，比较权重读取与部分和写回。","Exchange loop order and compare weight reads and partial-sum writes.")],
    cases:[reading("b1f86ec58c43","越过 256 行边界，核对末块的实际占用。","Cross the 256-row boundary and inspect final-tile utilization."),reading("fee78f936173","移动卷积窗口，找出保留与新传的像素。","Move a convolution window and identify retained and new pixels."),reading("8a257acdd926","改变矩阵分块，计算跨层搬运量。","Vary matrix tiling and count transfers across a memory boundary."),reading("71909be1c8e5","跟踪瓦片穿过环形缓冲区的整个生命周期。","Follow a tile through its lifetime in a circular buffer."),reading("64bc74abec55","沿流式窗口核对跨包保留的数据。","Track the data retained across packet boundaries in a streaming window.")],
    next:[turn("neural","当边上传递脉冲或带符号部分和，映射还要保留什么？","What must a mapping preserve when edges carry spikes or signed partial sums?"),turn("buffers","回到一个单槽，逐拍找出吞吐受限的位置。","Return to a single buffer and locate the cycle that limits throughput.")]
  },
  neural: {
    name:["神经计算映射","Neural mapping"], question:["拆分一个神经元的计算，怎样保持它的输出和时序？","How do you split a neuron’s computation and preserve both value and timing?"],
    intro:["把累加、激活和状态更新分别定位，再沿核间通路检查数据的符号和到达时间。","Locate accumulation, activation and state updates, then check the sign and arrival time of values crossing cores."],
    core:[reading("329704cadfc5","跟随负的部分和越过核边界，再做激活。","Carry a negative partial sum across a core boundary before activation."),reading("fc453548e733","比较两类神经计算在功能核之间传递什么。","Compare what the two neural representations pass between functional cores.")],
    cases:[reading("226eb9982177","沿突触阵列和外围逻辑追踪一次计算。","Trace a computation through the synaptic array and peripheral logic."),reading("483597ea2254","设置不同的突触延迟，检查每一步的到期事件。","Set different synaptic delays and inspect the events due at each step.")],
    next:[turn("services","把单个模型接入多模型服务，追踪一次推理请求。","Connect a model to a multi-model service and follow one inference request.")]
  }
};
