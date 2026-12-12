// Reading order and junctions. The public catalog supplies all visible node titles.
const ids = (...values) => values.map(value => "information_" + value);

export const foundations = ["staticModel", "dynamicModel", "petri", "determinacy"];

export const routes = [
  [
    "tokens",
    "machines",
    "tasks",
    "spatial",
    "routing",
    "issues"
  ],
  [
    "rates",
    "buffers",
    "circuits",
    "synthesis",
    "crossbar",
    "songCompiler",
    "neuroCompiler",
    "tiles",
    "layout"
  ],
  [
    "values",
    "algorithms",
    "services",
    "progress",
    "views",
    "streaming",
    "branches"
  ],
  [
    "placement",
    "reuse",
    "coordinates",
    "neural",
    "brainInspired",
    "spikeLearning",
    "eventRouting",
    "elasticTasks",
    "eventVision",
    "placeRecognition",
    "spikePipeline",
    "sparse",
    "attention"
  ]
];

export const stops = {
  start: {
    core: ids("8f7096e24c31"),
    cases: [],
    next: [...foundations, ...routes.map(route => route[0])]
  },
  staticModel: {
    core: ids("15c41029b68a", "b0ee14ae2923"),
    cases: [],
    next: ["dynamicModel", "buffers"]
  },
  dynamicModel: {
    core: ids("89cd81e8b711", "bbcd15c0fc5b"),
    cases: [],
    next: ["tokens", "machines"]
  },
  petri: {
    core: ids("21ee02b49ada"),
    cases: [],
    next: ["determinacy", "rates"]
  },
  determinacy: {
    core: ids("fa60f4415064"),
    cases: [],
    next: ["rates", "values"]
  },
  tokens: {
    core: ids("7dcd7d4b290e", "f3de81e4ae38"),
    cases: ids("7b767a831781"),
    next: ["machines","values"]
  },
  machines: {
    core: ids("685084a79cbf", "8ea078700523"),
    cases: ids("3bc7ca5855eb", "1b8d03dfd49c", "a5fffd06289f", "1a7acc1e6979"),
    next: ["tasks","placement"]
  },
  tasks: {
    core: ids("3dbec617f3a8", "d778dcca2a51"),
    cases: ids("5bb3e31e1f33", "fb15c8895d07", "1404ec9e0ebb", "7972964b9d93", "e772171c7efe", "fda20dda993d", "a4627dd3a38d"),
    next: ["spatial","services","algorithms"]
  },
  rates: {
    core: ids("f570fed075a0", "b080508f595a"),
    cases: ids("b6f1e5ebaff4"),
    next: ["buffers","services"]
  },
  buffers: {
    core: ids("0efec724a735", "110200e78324"),
    cases: ids("70ceb6861505", "d29d074116b4"),
    next: ["circuits","reuse"]
  },
  circuits: {
    core: ids("300c3a7f1b02", "e340c7a177fe"),
    cases: ids("4b69f42b9ecb", "a0b7ac4ed0dc"),
    next: ["synthesis","placement"]
  },
  values: {
    core: ids("779ac944907a", "3d1ca20a6d0f"),
    cases: ids("e0b6d771e85a", "9d62c8b87784", "97c6ab84b05b"),
    next: ["algorithms","tokens"]
  },
  algorithms: {
    core: ids("d05f39b18a0c", "9147be7884a3"),
    cases: ids("2dfd775baf33"),
    next: ["services","tasks"]
  },
  services: {
    core: ids("acd3babec60d", "a1a9f34055b5"),
    cases: ids("aea7d43d973b", "52a57bcafa29"),
    next: ["progress","reuse"]
  },
  placement: {
    core: ids("cc296ca4cbba", "c19e14919cf8"),
    cases: ids("30f0016dda22", "5554677e7292", "45307440b56b"),
    next: ["reuse","circuits"]
  },
  reuse: {
    core: ids("81ae033038de", "58c9ae604153"),
    cases: ids("b1f86ec58c43", "fee78f936173", "8a257acdd926", "71909be1c8e5", "64bc74abec55", "dcaa735f7e61"),
    next: ["coordinates","buffers"]
  },
  neural: {
    core: ids("329704cadfc5", "fc453548e733"),
    cases: ids("226eb9982177", "483597ea2254", "d1a3bc3b3909"),
    next: ["brainInspired","sparse","services"]
  },
  brainInspired: {
    core: ids("0816bd0b4b24"),
    cases: ids("ff9e250594e1", "a369ff2d7ed4"),
    next: ["spikeLearning","elasticTasks","songCompiler","placeRecognition"]
  },
  spikeLearning: {
    core: ids("9de42622389d"),
    cases: ids("806889e2fe6f", "a5bacb9b24cd"),
    next: ["eventRouting","neuroCompiler"]
  },
  eventRouting: {
    core: ids("bef777e66226"),
    cases: ids("2b451ba292da", "6073dc6bdb78"),
    next: ["elasticTasks","routing"]
  },
  eventVision: {
    core: ids("a474289bc0b5"),
    cases: ids("97dae16657c0", "f74d676edad5"),
    next: ["placeRecognition","streaming"]
  },
  spikePipeline: {
    core: ids("4ffd73102ac4"),
    cases: ids("e5eb156ae292", "70a8362ad307"),
    next: ["sparse","buffers"]
  },
  elasticTasks: {
    core: ids("6fafbb572aa5"),
    cases: ids("91e7152a9bee", "d50e77e7f060"),
    next: ["eventVision","placeRecognition","tasks"]
  },
  placeRecognition: {
    core: ids("d85140e8b9c7"),
    cases: ids("52673b947984", "9b050e4c91b3"),
    next: ["spikePipeline","sparse","services"]
  },
  routing: {
    core: ids("a172410ea8a2", "40d04e54c2b2", "02aa54680063"),
    cases: ids("2862064a06ea", "39cab41e639b", "c0938d36f479"),
    next: ["issues","tiles"]
  },
  issues: {
    core: ids("6410feffa920", "78eda4a1920c"),
    cases: ids("2e039840a834", "f05cf9f62f25"),
    next: ["branches"]
  },
  tiles: {
    core: ids("688c231f2929", "8538a6c31149"),
    cases: ids("8e7348fee21c", "4876c178d00e", "7b6504c0f6ed"),
    next: ["layout"]
  },
  layout: {
    core: ids("a1f6e680e66a", "be15d788bc11"),
    cases: ids("dfdb344e1e87"),
    next: ["streaming"]
  },
  streaming: {
    core: ids("e76e8bc0d581", "98d33aadd2be"),
    cases: ids("b51629eeef97", "78a72c53c3aa"),
    next: ["branches"]
  },
  branches: {
    core: ids("85e2c1bd916a", "ebf5ce83035d"),
    cases: ids("3e0cd6eb3a3e", "357a50203364"),
    next: ["sparse"]
  },
  sparse: {
    core: ids("45fef6d4e5c9", "a1dbfc67403a"),
    cases: ids("72f9312417ec", "7209c1948d82"),
    next: ["attention","routing"]
  },
  spatial: {
    core: ids("e1043f729809"),
    cases: ids("6d99d8c9505b", "49d2d238abb0"),
    next: ["placement","routing"]
  },
  synthesis: {
    core: ids("7b2b359cc414", "4ca4c65ff73b"),
    cases: ids("74995c4bad2f", "8eb9864c1e64", "3a7454831236"),
    next: ["crossbar","songCompiler","tiles","spatial"]
  },
  crossbar: {
    core: ids("8c760cb2f165"),
    cases: ids("4b0acd4f520c", "17edd8de12f5", "f061784cc361"),
    next: ["songCompiler","neural"]
  },
  neuroCompiler: {
    core: ids("bfa62e94f8ea"),
    cases: ids("6f859ac9f5ab"),
    next: ["tiles","spikeLearning"]
  },
  songCompiler: {
    core: ids("6b51e08230af"),
    cases: ids("40924d60e466", "a58b42e69154"),
    next: ["neuroCompiler","tiles","neural"]
  },
  progress: {
    core: ids("04d15eaa3f90"),
    cases: ids("cdcb802e9ae5", "e571c53670bd", "d5f326149a79"),
    next: ["views","rates"]
  },
  views: {
    core: ids("78675d804b14", "f1cea02945ac"),
    cases: ids("aa75fef6eaa0", "f9050db1cfb4"),
    next: ["streaming","tasks"]
  },
  coordinates: {
    core: ids("4c5632a06506"),
    cases: ids("2b10b9262971", "529bfbf00a54", "c68fd87714a0"),
    next: ["neural","layout"]
  },
  attention: {
    core: ids("a38371dd1c71"),
    cases: ids("443e777c7ab2", "9b0fa970d5af", "2a9c3947c21b"),
    next: ["routing","tiles"]
  },
};
