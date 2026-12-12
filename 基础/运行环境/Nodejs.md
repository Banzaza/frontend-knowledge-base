# Node.js 面试题及答案整理

## 说说你对 Node.js 的理解？优缺点？应用场景？

**理解：**
Node.js 是一个基于 Chrome V8 引擎的 JavaScript 运行时环境，它让 JavaScript 可以脱离浏览器运行在服务端。Node.js 采用**事件驱动、非阻塞 I/O** 模型，使其轻量且高效。

**优点：**

- **高并发处理能力**：基于事件循环和异步非阻塞 I/O，擅长处理高并发的 I/O 密集型任务。
- **前后端语言统一**：使用 JavaScript，降低全栈开发的学习和沟通成本，便于复用代码（如表单校验、同构渲染 SSR）。
- **生态丰富**：拥有全球最大的开源包管理生态 npm。

**缺点：**

- **不适合 CPU 密集型任务**：单线程主事件循环一旦被耗时计算阻塞，整个应用将无法响应其他请求（虽可用 `worker_threads` 缓解，但并非强项）。
- **可靠性相对较弱**：单线程下未捕获的异常可能导致整个进程崩溃（需配合 PM2 等进程管理工具）。
- **回调地狱风险**（现代已通过 Promise / `async/await` 解决）。

**应用场景：**

- **I/O 密集型应用**：API 网关、BFF（Backend For Frontend）中间层、微服务。
- **实时应用**：聊天室、协同编辑、在线游戏（基于 WebSocket）。
- **前端工程化工具**：Webpack、Vite、Babel、ESLint、CLI 脚手架等。
- **服务端渲染（SSR）**：Next.js、Nuxt.js。

---

## 说说 Node.js 有哪些全局对象？

Node.js 中的全局对象是 `global`（ES2020 起统一为 `globalThis`）。常见的全局对象/属性包括：

- **真正的全局对象**：`global`、`process`、`Buffer`、`console`、`setTimeout` / `setInterval` / `setImmediate`、`URL`、`TextEncoder` 等。
- **模块级伪全局对象**（实际是模块包装函数的参数，每个模块独立）：`__dirname`（当前文件所在目录）、`__filename`（当前文件绝对路径）、`exports`、`module`、`require`。

---

## 说说对 Node 中的 process 的理解？有哪些常用方法？

**理解：**
`process` 是 Node.js 的全局对象，代表当前正在运行的 Node.js 进程。通过它可以获取进程信息、环境变量、命令行参数，以及控制进程的生命周期。

**常用属性与方法：**

- `process.env`：获取环境变量。
- `process.argv`：获取命令行参数数组。
- `process.cwd()`：返回当前工作目录。
- `process.exit([code])`：退出当前进程（0 表示正常退出，非 0 表示异常）。
- `process.nextTick(callback)`：将回调放入微任务队列（优先级高于 `Promise.then`）。
- `process.memoryUsage()` / `process.cpuUsage()`：获取内存和 CPU 使用情况。
- `process.pid` / `process.ppid`：获取当前进程 ID 和父进程 ID。
- `process.on('uncaughtException' | 'unhandledRejection' | 'SIGINT', cb)`：监听未捕获异常、未处理 Promise 拒绝及系统信号。

---

## 说说对 Node 中的 fs 模块的理解？有哪些常用方法？

**理解：**
`fs`（File System）是 Node.js 的核心模块，用于与文件系统进行交互。它提供了三种风格的 API：**同步（Sync）**、**异步回调** 和 **Promise（`fs/promises`）**。

**常用方法：**

- **文件读写**：`fs.readFile` / `fs.writeFile` / `fs.appendFile`
- **流式读写**：`fs.createReadStream` / `fs.createWriteStream`
- **目录操作**：`fs.mkdir` / `fs.readdir` / `fs.rmdir` / `fs.rm`
- **文件信息与状态**：`fs.stat` / `fs.lstat` / `fs.access`
- **文件操作**：`fs.rename` / `fs.unlink`（删除文件）/ `fs.copyFile`
- **文件监听**：`fs.watch` / `fs.watchFile`

---

## 说说对 Node 中的 Buffer 的理解？应用场景？

**理解：**
JavaScript 原生擅长处理字符串，但不擅长处理二进制数据。`Buffer` 是 Node.js 提供的用于直接操作**二进制数据流**的全局类。它在 V8 堆外（C++ 层面）分配固定大小的内存空间，类似于整数数组（每个元素为 0~255 的字节）。

**应用场景：**

- **I/O 操作**：文件读写（图片、视频、音频等二进制文件）。
- **网络通信**：TCP/HTTP 数据包传输与解析。
- **加解密与压缩**：`crypto`、`zlib` 模块的数据处理。
- **编码转换**：在 `utf8`、`base64`、`hex` 等编码之间转换。

---

## 说说对 Node 中的 Stream 的理解？应用场景？

**理解：**
`Stream`（流）是 Node.js 中处理流式数据的抽象接口。它允许数据**分块（chunk）**读取和写入，而不需要一次性将全部数据加载到内存中，极大降低了内存占用并提升了处理效率（边读边写）。

**应用场景：**

- **大文件读写与复制**：避免内存溢出（OOM）。
- **HTTP 请求与响应**：`req` 是可读流，`res` 是可写流。
- **数据压缩与解压**：结合 `zlib` 通过 `.pipe()` 管道流式压缩。
- **音视频流媒体传输**：边下载边播放。

---

## 说说 Node 中的 EventEmitter？如何实现一个 EventEmitter？

**理解：**
`EventEmitter` 是 Node.js `events` 模块提供的核心类，实现了经典的**发布-订阅模式（观察者模式）**。Node.js 中绝大多数核心模块（如 `fs`、`http`、`stream`、`process`）都继承自 `EventEmitter`。

**手写实现：**

```javascript
class EventEmitter {
  constructor() {
    this.events = Object.create(null);
  }

  // 注册事件监听
  on(eventName, listener) {
    if (!this.events[eventName]) {
      this.events[eventName] = [];
    }
    this.events[eventName].push(listener);
    return this;
  }

  // 触发事件
  emit(eventName, ...args) {
    const listeners = this.events[eventName];
    if (!listeners) return false;
    // 拷贝一份数组，防止执行过程中 off 导致遍历异常
    listeners.slice().forEach((fn) => fn.apply(this, args));
    return true;
  }

  // 移除监听
  off(eventName, listener) {
    const listeners = this.events[eventName];
    if (!listeners) return this;
    this.events[eventName] = listeners.filter(
      (fn) => fn !== listener && fn.origin !== listener,
    );
    return this;
  }

  // 只触发一次
  once(eventName, listener) {
    const wrapper = (...args) => {
      listener.apply(this, args);
      this.off(eventName, wrapper);
    };
    wrapper.origin = listener; // 便于外部通过 off(eventName, listener) 移除
    this.on(eventName, wrapper);
    return this;
  }
}
```

---

## 说说对 Node.js 中的事件循环机制理解？

Node.js 的事件循环由底层的 **libuv** 库实现，分为 **6 个阶段（Phases）**，按固定顺序循环执行：

1. **timers（定时器阶段）**：执行到期的 `setTimeout` 和 `setInterval` 回调。
2. **pending callbacks（待定回调阶段）**：执行延迟到下一个循环迭代的 I/O 回调（如部分 TCP 错误）。
3. **idle, prepare**：仅 libuv 内部使用。
4. **poll（轮询阶段）**：检索新的 I/O 事件，执行 I/O 相关回调；若队列为空，则会在此阻塞等待新事件或定时器到期。
5. **check（检测阶段）**：执行 `setImmediate()` 的回调。
6. **close callbacks（关闭回调阶段）**：执行如 `socket.on('close', ...)` 等关闭事件回调。

**微任务执行时机：**
在 Node.js 11+ 版本之后，每执行完一个宏任务（回调），就会清空微任务队列（与浏览器保持一致）。其中 `process.nextTick` 队列的优先级**高于** `Promise.then` 等普通微任务。

---

## 说说 Node 文件查找的优先级以及 Require 方法的文件查找策略？

当调用 `require(X)` 时，Node.js 按以下顺序查找：

1. **缓存优先**：先检查 `require.cache`，命中则直接返回。
2. **核心模块**：如 `fs`、`http`，优先级最高，直接加载内置模块。
3. **路径模块**（以 `/`、`./`、`../` 开头）：
   - 按文件查找：`X` -> `X.js` -> `X.json` -> `X.node`。
   - 按目录查找：查找 `X/package.json` 中的 `main` 字段；若无，则依次查找 `X/index.js` -> `X/index.json` -> `X/index.node`。
4. **第三方模块**（非核心、非路径）：
   - 从当前目录的 `node_modules` 开始查找，若找不到则逐级向上查找父目录的 `node_modules`，直到根目录。
5. **找不到**：抛出 `MODULE_NOT_FOUND` 错误。

---

## 说说对中间件概念的理解，如何封装 node 中间件？

**理解：**
中间件（Middleware）本质上是一个函数，位于请求（Request）和响应（Response）的生命周期之间。它可以访问请求对象、响应对象以及下一个中间件函数（`next`），用于实现日志记录、鉴权、参数解析、错误处理、跨域等横切关注点逻辑。

**封装方式（以 Express / Koa 为例）：**
通常采用**高阶函数**（工厂函数）模式，接收配置参数，返回标准的中间件函数：

```javascript
// Koa 中间件示例：请求耗时统计
function loggerMiddleware(options = { prefix: "[LOG]" }) {
  return async (ctx, next) => {
    const start = Date.now();
    await next(); // 交出控制权给下一个中间件
    const ms = Date.now() - start;
    console.log(`${options.prefix} ${ctx.method} ${ctx.url} - ${ms}ms`);
  };
}
```

---

## 如何实现 JWT 鉴权机制？说说你的思路

**JWT（JSON Web Token）结构**：由三部分通过 `.` 拼接而成：`Header.Payload.Signature`。

**实现思路：**

1. **登录签发**：用户提交账号密码，服务端校验通过后，将非敏感用户信息（如 `userId`、`role`）放入 Payload，使用服务端密钥（Secret）或私钥签名生成 Token（如使用 `jsonwebtoken` 库），返回给前端。
2. **前端存储与携带**：前端将 Token 存储在 `localStorage` 或 `HttpOnly Cookie` 中；后续请求在 HTTP Header 中携带：`Authorization: Bearer <token>`。
3. **服务端鉴权中间件**：拦截受保护的路由，提取 Header 中的 Token，使用密钥校验签名是否有效及是否过期。
   - 校验通过：将解析出的用户信息挂载到 `req.user` / `ctx.state.user`，放行。
   - 校验失败/过期：返回 `401 Unauthorized`。
4. **安全增强**：使用 HTTPS、设置合理的过期时间、配合 Refresh Token 实现无感刷新。

---

## 如何实现文件上传？说说你的思路

**实现思路：**

1. **前端**：使用 `FormData` 封装文件对象，通过 `POST` 请求发送，设置 `Content-Type: multipart/form-data`。
2. **后端解析**：Node.js 原生不解析 `multipart/form-data`，通常使用 `multer`（Express）、`koa-body` / `@koa/multer`（Koa）或底层库 `busboy`、`formidable` 来流式解析请求体中的文件流。
3. **文件存储**：
   - 小文件：直接写入本地磁盘或上传至对象存储（OSS/S3）。
   - **大文件优化**：采用**分片上传（Chunk Upload）** + **秒传（计算文件 Hash 校验是否已存在）** + **断点续传（记录已上传分片索引）**，所有分片上传完成后由服务端合并。
4. **安全校验**：校验文件大小限制、白名单后缀与真实 MIME 类型（Magic Number），并对文件名进行重命名（防止路径遍历攻击）。

---

## 如果让你来设计一个分页功能，你会怎么设计？前后端如何交互？

**前后端交互协议：**

- **请求参数**：`page`（当前页码，默认 1）、`pageSize`（每页条数，默认 10，需限制最大值防恶意拉取），可选排序字段 `sortBy`、`order` 和筛选条件。
- **响应结构**：
  ```json
  {
    "code": 200,
    "data": {
      "list": [...],
      "pagination": {
        "page": 1,
        "pageSize": 10,
        "total": 125,
        "totalPages": 13
      }
    }
  }
  ```

**数据库层面设计：**

1. **传统分页（Offset-Limit）**：`LIMIT pageSize OFFSET (page - 1) * pageSize`。适合中小数据量、需要跳页的场景；缺点是深分页（Offset 极大）时性能差。
2. **游标分页（Cursor-based / 瀑布流）**：传入上一页最后一条记录的唯一递增 ID（`lastId`），查询 `WHERE id > lastId LIMIT pageSize`。性能极高，避免数据插入导致的重复或漏读，适合无限滚动场景。

---

## Node 性能如何进行监控以及优化？

**性能监控：**

- **系统指标**：CPU 使用率、内存占用、事件循环延迟（Event Loop Lag）、句柄数。
- **工具与 APM**：PM2 监控、Prometheus + Grafana、OpenTelemetry、阿里云 Node.js 性能平台、Clinic.js（Doctor/Flame/Bubbleprof）、V8 Inspector（CPU Profile / Heap Snapshot）。

**性能优化：**

- **利用多核**：使用 `cluster` 模块或 PM2 集群模式。
- **避免阻塞事件循环**：将 CPU 密集型任务拆分或交给 `worker_threads` / 独立微服务；避免同步 API（如 `fs.readFileSync`）。
- **流式处理**：大文件与大数据传输使用 `Stream`。
- **缓存策略**：合理使用 Redis 或进程内 LRU 缓存，减少数据库查询。
- **连接池与复用**：开启 HTTP Keep-Alive，合理配置数据库连接池。
- **排查内存泄漏**：定期分析堆快照，避免全局变量堆积、未清理的定时器和事件监听器。

---

## 有没有读过 koa 的源码，什么是洋葱模型呢？

**洋葱模型：**
Koa 的中间件执行流程像一颗洋葱，请求从外层进入，依次穿过每一层中间件的**前置逻辑**（`await next()` 之前），到达最内层核心业务逻辑后，再由内向外依次执行每一层中间件的**后置逻辑**（`await next()` 之后）。

**核心源码机制：**
Koa 源码非常精简（核心仅 4 个文件：`application.js`、`context.js`、`request.js`、`response.js`）。其洋葱模型是通过 `koa-compose` 将中间件数组组合成一个嵌套的 Promise 链式调用实现的。

---

## 如何监控文件的变动？

1. **`fs.watch(filename, listener)`**：基于操作系统底层的文件系统通知机制（如 Linux 的 `inotify`、macOS 的 `FSEvents`），性能好，但跨平台表现存在细微差异（如可能触发多次事件）。
2. **`fs.watchFile(filename, listener)`**：基于定时轮询（`fs.stat`），兼容性好但性能开销大。
3. **第三方库 `chokidar`**（推荐）：封装了 `fs.watch` 和 `fs.watchFile`，解决了跨平台兼容性、重复触发、递归监听目录等问题，Webpack、Vite 等工具均使用它。

---

## 在 Node 应用中如何利用多核心 CPU 的优势？

1. **`cluster` 模块**：主进程（Master）负责监听端口并分发请求，根据 CPU 核心数（`os.cpus().length`）fork 出多个子进程（Worker）共享同一端口处理请求。
2. **PM2 集群模式**：在生产环境中直接使用 `pm2 start app.js -i max`，底层基于 `cluster`，且自带负载均衡、零停机重启和进程守护。
3. **`worker_threads`（工作线程）**：适用于 CPU 密集型计算任务，线程间可共享内存（`SharedArrayBuffer`），开销比进程更小。
4. **`child_process`（子进程）**：将独立任务交给子进程执行。

---

## Node 中 cluster 的原理是什么？

`cluster` 模块底层基于 `child_process.fork()` 创建多个子进程，并实现了**多进程共享同一端口**的能力：

1. **Master 进程**负责创建 TCP 服务器并监听目标端口。
2. **Worker 进程**调用 `server.listen()` 时，并不会真正绑定端口，而是通过 IPC 通道向 Master 发送消息，由 Master 统一接收连接。
3. 当新连接到来时，Master 采用负载均衡策略（Linux/macOS 默认为 **Round-Robin 轮询**，Windows 由操作系统调度）将连接句柄分发给空闲的 Worker 进程处理。

---

## Node 中如何判断一个路径是文件还是文件夹？

使用 `fs.stat`（或 `fs.promises.stat` / `fs.statSync`）获取 `fs.Stats` 对象，再调用其方法判断：

```javascript
const fs = require("fs/promises");

async function checkPath(targetPath) {
  const stats = await fs.stat(targetPath);
  if (stats.isFile()) {
    console.log("是文件");
  } else if (stats.isDirectory()) {
    console.log("是文件夹");
  }
}
```

_注：如果要区分符号链接（软链接），应使用 `fs.lstat()` 和 `stats.isSymbolicLink()`。_

---

## 以下代码，koa 会返回什么数据

> **注**：原题文档中缺失了具体的代码片段。

在 Koa 面试中，这类题目通常考察以下两种经典场景：

1. **中间件中忘记写 `await next()`**：
   如果外层中间件调用了 `next()` 但没有 `await`，外层中间件会立即结束，Koa 认为请求已处理完毕并提前发送响应（常见返回 `404 Not Found` 或外层提前设置的 `ctx.body`），导致内层异步设置的 `ctx.body` 失效。
2. **多次赋值 `ctx.body` 与洋葱模型执行顺序**：
   由于洋葱模型先执行 `await next()` 之前的代码，再执行内层，最后回溯执行 `await next()` 之后的代码，最终返回的是**最后一次被赋值的 `ctx.body`**。

---

## Node 如何进行进程间通信？

1. **内置 IPC 通道**：父进程通过 `child_process.fork()` 或 `cluster` 创建子进程时，会自动建立 IPC 通道，双方通过 `process.send()` 和 `process.on('message', cb)` 通信。
2. **标准输入输出（stdio）**：通过子进程的 `stdin`、`stdout`、`stderr` 流进行管道通信。
3. **Socket / HTTP**：通过 Unix Domain Socket（本地套接字）或 TCP/HTTP 接口通信。
4. **中间件/消息队列**：通过 Redis Pub/Sub、RabbitMQ、Kafka 等实现跨进程甚至跨机器通信。

---

## 有没有用过 continuous local storage，用在了哪里？

**理解：**
CLS（Continuation-Local Storage）类似于 Java 中的 `ThreadLocal`，用于在异步调用链中透传上下文数据，而无需在每个函数参数中显式传递。早期使用第三方库 `cls-hooked`，**Node.js 12.17+ 已内置官方实现 `AsyncLocalStorage`（位于 `async_hooks` 模块）**。

**常见应用场景：**

- **全链路追踪（Tracing）**：在请求入口生成唯一的 `traceId` / `requestId`，在后续任意深层的日志打印、数据库查询中自动获取该 ID。
- **透传用户信息**：在鉴权后存储当前登录用户上下文。
- **数据库事务上下文**：在多层 Service 调用中隐式共享同一个数据库连接/事务对象。

---

## Promise 在异步资源的生命周期 (async_hooks) 中是如何被销毁的？

在 `async_hooks` 中，每个 `Promise` 都会被追踪为一个异步资源（类型为 `PROMISE`）。

- 当 Promise 创建时，触发 `init` 钩子。
- 当 Promise 的 `.then` / `.catch` 回调执行前后，触发 `before` 和 `after` 钩子。
- **销毁机制**：Promise 没有显式的关闭操作，它的 `destroy` 钩子是在 **V8 垃圾回收（GC）** 回收该 Promise 对象时才会被触发的。因此，如果存在内存泄漏或未触发 GC，`destroy` 不会立即执行；且开启 `async_hooks` 追踪 Promise 会带来一定的性能开销。

---

## 在 node 中如何监听异步资源的生命周期？

使用 Node.js 内置的 `async_hooks` 模块，通过 `async_hooks.createHook()` 注册生命周期回调函数并调用 `.enable()` 开启：

```javascript
const async_hooks = require("async_hooks");
const fs = require("fs");

const hook = async_hooks.createHook({
  init(asyncId, type, triggerAsyncId, resource) {
    // 异步资源初始化时触发
    fs.writeSync(1, `init: ${type}(${asyncId})\n`);
  },
  before(asyncId) {
    /* 异步回调执行前 */
  },
  after(asyncId) {
    /* 异步回调执行后 */
  },
  destroy(asyncId) {
    /* 异步资源销毁时 */
  },
  promiseResolve(asyncId) {
    /* Promise resolve 时 */
  },
});

hook.enable();
```

_注意：钩子内部不能使用异步的 `console.log`，否则会导致无限递归，应使用同步的 `fs.writeSync(1, ...)`。_

---

## 测试中 TDD 与 BDD 有什么区别？

- **TDD（Test-Driven Development，测试驱动开发）**：
  - **关注点**：代码实现与单元功能（“代码是否正确实现”）。
  - **流程**：先写失败的测试用例（红） -> 写最少代码让测试通过（绿） -> 重构代码。
  - **风格**：偏技术视角，常用 `assert` 断言（如 `assert.equal(add(1, 2), 3)`）。
- **BDD（Behavior-Driven Development，行为驱动开发）**：
  - **关注点**：用户行为与业务需求（“系统是否按预期行为工作”）。
  - **流程**：以自然语言描述业务场景（Given-When-Then），促进开发、测试和产品之间的沟通。
  - **风格**：贴近自然语言，常用 `describe` / `it` / `expect`（如 Jest、Mocha + Chai）。

---

## `node --max-old-space-size=4096` 是什么意思？

这是传递给 V8 引擎的启动参数，用于**设置 V8 堆内存中“老生代（Old Space）”的最大内存限制为 4096 MB（4GB）**。
Node.js 默认的老生代内存上限通常在 1.4GB~2GB 左右（取决于系统和版本）。当运行大型构建任务（如 Webpack 打包）或处理大数据导致 `FATAL ERROR: JavaScript heap out of memory` 时，可通过该参数调大内存上限。

---

## 如何理解 Node 的异步非阻塞 I/O？

- **阻塞 vs 非阻塞**：关注的是**调用者等待结果时的状态**。非阻塞意味着发起 I/O 请求后，主线程不会停下来干等，而是立即返回继续执行后续代码。
- **同步 vs 异步**：关注的是**消息通知机制**。异步意味着 I/O 操作完成后，底层会主动通过事件/回调通知主线程。
- **Node.js 的实现**：主线程（JavaScript）发起 I/O 请求后，交由底层的 **libuv**（利用操作系统的 epoll/kqueue/IOCP 或内部线程池）在后台执行真正的 I/O；完成后将回调函数推入事件循环队列，主线程空闲时取出执行。

---

## 当 Node 应用发生 gc 时，如何监控？

1. **使用 `perf_hooks` 模块**（Node.js 内置）：通过 `PerformanceObserver` 监听 `entryTypes: ['gc']`，可实时获取每次 GC 的耗时和类型（Scavenge、Mark-Sweep-Compact 等）。
2. **使用第三方监控库**：如 `gc-stats`、`prom-client`（结合 Prometheus 采集 GC 指标）。
3. **启动参数日志**：通过 `--trace-gc` 输出 GC 日志并采集分析。

---

## Node 应用中如何查看 gc 的日志？

在启动 Node.js 进程时添加 V8 命令行参数：

- `node --trace-gc app.js`：打印每次 GC 的简要信息（类型、耗时、GC 前后堆大小）。
- `node --trace-gc-verbose app.js`：打印更详细的各内存区域（新生代、老生代等）的 GC 详情。

---

## 如何获取你们 Node 项目的 cpu profile 快照？

1. **命令行参数**：启动时加上 `node --cpu-prof app.js`，进程退出时会在当前目录生成 `.cpuprofile` 文件，可拖入 Chrome DevTools 的 Performance/Profiler 面板分析。
2. **代码动态采集**：使用内置 `inspector` 模块，向当前进程发送 `Profiler.start` 和 `Profiler.stop` 指令，适合线上通过接口按需触发。
3. **Chrome DevTools 远程调试**：使用 `node --inspect app.js` 启动，在 Chrome 中打开 `chrome://inspect` 手动录制。
4. **专业工具**：使用 `clinic flame` 生成火焰图。

---

## Node 中循环引用会发生什么？

Node.js（CommonJS）**允许循环引用，不会导致死循环或报错**，但可能会拿到**未完全初始化的对象**。
**执行机制**：

1. 模块 A 加载到一半时 `require` 模块 B。
2. Node.js 会将模块 A **当前已导出的部分（`exports`）** 存入缓存。
3. 模块 B 中 `require` 模块 A 时，直接从缓存中拿到模块 A **未执行完的 `exports`**。
4. 模块 B 执行完毕后返回给模块 A，模块 A 继续执行剩余代码。

---

## Node 中 require 时发生了什么？

1. **路径分析**：解析模块标识符，定位文件的绝对路径。
2. **缓存检查**：检查 `Module._cache` 中是否存在该路径的模块，存在则直接返回 `module.exports`。
3. **创建模块实例**：实例化一个新的 `Module` 对象并立即加入缓存（解决循环引用）。
4. **文件加载与编译**：根据文件后缀（`.js` / `.json` / `.node`）读取内容。对于 `.js` 文件，Node 会用模块包装函数包裹代码：
   `(function(exports, require, module, __filename, __dirname) { ... })`
5. **执行与返回**：在 V8 中执行包装后的函数，最后返回 `module.exports`。

---

## 简述 node/v8 中的垃圾回收机制

V8 采用**分代式垃圾回收**策略，将堆内存分为**新生代**和**老生代**：

1. **新生代（New Space）**：存放生命周期短的对象，空间较小。采用 **Scavenge 算法（Cheney 复制算法）**，将空间分为 `From` 和 `To` 两半，存活对象从 `From` 复制到 `To`，然后角色互换。经过多次 GC 仍存活或 `To` 空间占比超过 25% 的对象会**晋升**到老生代。
2. **老生代（Old Space）**：存放生命周期长或体积大的对象。采用 **Mark-Sweep（标记-清除）** 和 **Mark-Compact（标记-整理，解决内存碎片）** 算法。
3. **优化机制**：为减少 GC 导致的“全停顿（Stop-The-World）”，V8 引入了**增量标记（Incremental Marking）**、**并发标记（Concurrent Marking）**和**惰性清理**。

---

## node 中 exec，fork 与 spawn 有何区别？

三者均来自 `child_process` 模块，用于创建子进程：

- **`spawn`**：最底层、最基础的方法。以**流（Stream）**的形式返回子进程的 `stdout`/`stderr`，适合大数据量输出、长时间运行的进程；默认不启动 Shell。
- **`exec`**：基于 `spawn` 封装，会**启动一个 Shell** 来执行命令（支持管道、通配符等），并将输出**缓冲在内存**中（有 `maxBuffer` 限制），执行完毕后通过回调一次性返回，适合小输出量的命令。
- **`fork`**：`spawn` 的特例，专门用于**衍生新的 Node.js 进程**。它会自动在父子进程之间建立 **IPC 通信通道**，方便通过 `send` / `on('message')` 交互。

---

## node 中 dns.resolve 及 dns.lookup 有什么区别？

- **`dns.lookup()`**：调用操作系统的底层 API（`getaddrinfo`），会读取本地 `/etc/hosts` 文件，并且**在 libuv 线程池中同步执行**。高并发下如果 DNS 响应慢，可能会耗尽 libuv 线程池（默认 4 个线程），导致其他 I/O（如 `fs`）被阻塞。
- **`dns.resolve()`**：直接通过网络向 DNS 服务器发送异步请求，**不占用 libuv 线程池**，也不读取 `/etc/hosts` 文件。

---

## Node 中 require json 文件数据时，如何当文件更新时，重新 require？

因为 `require` 会将加载过的文件缓存在 `require.cache` 中，所以需要先删除对应的缓存，再重新 `require`：

```javascript
const filePath = require.resolve("./config.json");
delete require.cache[filePath];
const freshData = require("./config.json");
```

_注：更推荐的做法是使用 `fs.promises.readFile` 读取文件后 `JSON.parse()`，避免污染模块缓存。_

---

## node 中如何查看函数异步调用栈？

- **现代 Node.js（V8 引擎）**：V8 已原生支持 **Zero-cost async stack traces**，使用 `async/await` 时，报错的 `error.stack` 会自动保留完整的异步调用栈。
- **传统回调/复杂场景**：
  - 使用 Chrome DevTools（`node --inspect`）开启 Async Stack Traces 调试。
  - 开发环境可借助 `longjohn` 等库追踪长调用栈（注意：性能开销大，不可用于生产环境）。

---

## 有没有接触过 fs-extra，它是解决什么问题的？

**接触过。** `fs-extra` 是 Node.js 原生 `fs` 模块的增强版，完全兼容原生 `fs` 的 API，并解决了原生 `fs` 在早期版本中缺乏常用高级文件操作的问题：

- 提供了如 `copy`（递归复制目录）、`emptyDir`（清空目录）、`ensureFile` / `ensureDir`（确保文件/目录存在）、`move`（移动文件/目录）、`readJson` / `writeJson` 等便捷方法。
- 原生支持 Promise 和回调两种调用方式。

---

## 在 node 中如何开启 https？

使用内置的 `https` 模块，加载 SSL/TLS 证书（私钥 `key` 和证书 `cert`）即可：

```javascript
const https = require("https");
const fs = require("fs");

const options = {
  key: fs.readFileSync("private-key.pem"),
  cert: fs.readFileSync("certificate.pem"),
};

https
  .createServer(options, (req, res) => {
    res.writeHead(200);
    res.end("Hello HTTPS!");
  })
  .listen(443);
```

_注：生产环境中通常由 Nginx 或负载均衡器（SLB/ALB）卸载 HTTPS，Node.js 内部只需跑 HTTP。_

---

## node 中 module.exports 与 exports 有什么区别？

- 在模块初始化时，`exports` 只是指向 `module.exports` 的一个**引用**（`let exports = module.exports`）。
- Node.js 最终导出的是 **`module.exports`**。
- **区别**：可以通过 `exports.foo = 1` 挂载属性，但**不能直接给 `exports` 重新赋值**（如 `exports = { foo: 1 }`），因为这会切断它与 `module.exports` 的引用关系，导致导出为空对象；而 `module.exports = ...` 可以直接覆盖导出内容。

---

## 如何实现一个 timeout 的中间件？

以 Koa 为例，利用 `Promise.race` 将 `next()` 与一个超时定时器竞争：

```javascript
function timeoutMiddleware(ms = 5000) {
  return async (ctx, next) => {
    let timer;
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => {
        const err = new Error("Request Timeout");
        err.status = 408;
        reject(err);
      }, ms);
    });

    try {
      await Promise.race([next(), timeoutPromise]);
    } finally {
      clearTimeout(timer); // 无论成功或失败，务必清理定时器防内存泄漏
    }
  };
}
```

---

## 如何得知目前 node 版本的 v8 版本号？

1. **命令行**：执行 `node -p process.versions.v8`。
2. **代码中**：访问 `process.versions.v8`。

---

## 在 node 中如何判断一个对象是 stream？

1. **基础判断**：检查对象是否为非空对象且具有 `pipe` 方法（Duck Typing）：
   ```javascript
   const isStream = (obj) =>
     obj !== null && typeof obj === "object" && typeof obj.pipe === "function";
   ```
2. **严谨判断**：检查是否继承自 `stream.Stream`（`obj instanceof require('stream').Stream`），或使用成熟的开源包 `is-stream`。

---

## 在 node 端如何向服务器上传文件？

在 Node.js 端作为客户端上传文件，通常结合 `fs.createReadStream` 和 `FormData`（Node 18+ 原生支持 `fetch` 和 `FormData`，或使用 `axios` + `form-data` 库）：

```javascript
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

const form = new FormData();
form.append("file", fs.createReadStream("./test.png"));

axios.post("https://example.com/upload", form, {
  headers: form.getHeaders(),
});
```

---

## node 中 nextTick 与 setTimeout 有什么区别？

- **所属队列与优先级**：
  - `process.nextTick` 属于**微任务队列**（且优先级高于 `Promise.then`），会在当前同步代码执行完后、进入事件循环下一阶段前**立即清空**。
  - `setTimeout` 属于**宏任务**，位于事件循环的 `timers` 阶段。
- **风险**：递归调用 `process.nextTick` 会导致事件循环“饥饿”（I/O 回调永远得不到执行）；而 `setTimeout` 不会阻塞事件循环。

---

## 如何在生产环境部署一个 Node 应用？

1. **进程管理与守护**：使用 **PM2**（`pm2 start` 开启 cluster 模式、日志轮转、崩溃自动重启）或 **Docker + Kubernetes**（单容器单进程，由 K8s 负责多副本、健康检查和自动重启）。
2. **反向代理**：前置 **Nginx**，负责 HTTPS 卸载、静态资源托管、Gzip 压缩、负载均衡和限流。
3. **环境变量与配置**：设置 `NODE_ENV=production`，敏感配置通过环境变量或配置中心注入。
4. **监控与日志**：接入集中式日志系统（ELK/Loki）和 APM 监控告警。
5. **优雅退出（Graceful Shutdown）**：监听 `SIGTERM` 信号，停止接收新请求，待现有请求处理完毕并关闭数据库连接后再退出进程。

---

## express 中间件的原理是什么？

Express 内部维护了一个**路由和中间件栈（`stack` 数组）**，每一项是一个 `Layer` 对象。
当请求到来时，Express 通过一个递归的 `next()` 函数按注册顺序依次遍历 `stack`：

- 匹配路径和方法后，执行对应的中间件回调 `(req, res, next)`。
- 中间件调用 `next()` 则继续执行下一个 `Layer`；若调用 `next(err)`，则跳过普通中间件，直接寻找带有 4 个参数的错误处理中间件 `(err, req, res, next)`。
- 与 Koa 不同，Express 的 `next()` 是**线性回调模型**，不原生等待异步中间件的 Promise 返回。

---

## 如何检测并避免循环依赖？

**检测方法：**

- 使用静态分析工具：**Madge**（`npx madge --circular ./src`）或 ESLint 插件 `eslint-plugin-import`（开启 `import/no-cycle` 规则）。
- Webpack 生态可使用 `circular-dependency-plugin`。

**避免方法：**

- **提取公共模块**：将 A 和 B 共同依赖的逻辑抽离到独立的模块 C 中。
- **依赖注入（DI）**：通过函数参数或构造函数传入依赖，而不是在文件顶部直接 `require`/`import`。
- **延迟加载**：在函数内部按需 `require`，而不是顶层加载。

---

## 如何发布一个全局可执行命令的 npm package？

1. **编写入口脚本**：在脚本文件第一行添加 Shebang 声明：`#!/usr/bin/env node`。
2. **配置 `package.json`**：添加 `bin` 字段，映射命令名与脚本路径：
   ```json
   {
     "name": "my-cli",
     "version": "1.0.0",
     "bin": {
       "my-cli": "./bin/index.js"
     }
   }
   ```
3. **本地测试**：在项目根目录执行 `npm link`，即可在终端直接运行 `my-cli` 测试。
4. **发布**：执行 `npm login` 登录账号，然后运行 `npm publish` 发布到 npm 仓库。用户即可通过 `npm install -g my-cli` 全局安装使用。

---

## 如何正确得知某张图片的 MIME 格式？

**不能仅依赖文件扩展名**（后缀可被伪造），正确做法是**读取文件头部的魔数（Magic Number / 二进制签名）**：

- PNG：`89 50 4E 47 0D 0A 1A 0A`
- JPEG：`FF D8 FF`
- GIF：`47 49 46 38`
- WebP：`52 49 46 46 ... 57 45 42 50`

在 Node.js 实际开发中，推荐使用开源库 **`file-type`**，它通过读取文件前几个字节即可精准识别真实的 MIME 类型。

---

## 判断以下路由，将会响应哪一个路由

> **注**：原题文档中缺失了具体的路由代码片段。

在 Express/Koa 路由面试中，此类题目通常考察以下核心规则：

1. **定义顺序优先（First Match Wins）**：路由按注册顺序从上往下匹配，**先匹配到的路由生效**（除非它调用了 `next()`）。
2. **静态路由 vs 动态参数路由**：如果 `/users/:id` 定义在 `/users/profile` 之前，访问 `/users/profile` 会被 `/users/:id` 拦截（此时 `id` 为 `'profile'`）。因此**具体路由必须写在通配/动态路由之前**。

---

## 请简述重新登录 refresh token 的原理

为了兼顾**安全性**（Access Token 过期时间短，泄露风险小）和**用户体验**（不用频繁重新输入密码登录），引入双 Token 机制：

1. 登录成功时，服务端同时签发短期有效的 **Access Token**（如 15 分钟）和长期有效的 **Refresh Token**（如 7 天，通常存入数据库或 Redis，并建议前端存放在 `HttpOnly Cookie` 中）。
2. 客户端每次请求携带 Access Token。
3. 当 Access Token 过期，服务端返回 `401`。
4. 客户端拦截 `401` 响应，自动调用 `/refresh-token` 接口并携带 Refresh Token。
5. 服务端校验 Refresh Token 是否有效且未被吊销，通过后签发新的 Access Token（以及可选的新 Refresh Token，即 Token 轮换），客户端重试原请求，实现**无感刷新**。
6. 若 Refresh Token 也过期或失效，则跳转登录页要求用户重新登录。

---

## 简述 koa 的中间件原理，手写 koa-compose 代码

**原理：**
Koa 将所有通过 `app.use()` 注册的中间件存入 `middleware` 数组，请求到来时调用 `koa-compose` 将数组组合成一个返回 Promise 的函数。通过递归调用 `dispatch(i)`，将 `dispatch.bind(null, i + 1)` 作为 `next` 参数传给当前中间件，从而形成洋葱模型。

**手写 `koa-compose`：**

```javascript
function compose(middleware) {
  if (!Array.isArray(middleware))
    throw new TypeError("Middleware stack must be an array!");
  for (const fn of middleware) {
    if (typeof fn !== "function")
      throw new TypeError("Middleware must be composed of functions!");
  }

  return function (context, next) {
    let index = -1; // 用于防止同一个中间件多次调用 next()
    return dispatch(0);

    function dispatch(i) {
      if (i <= index) {
        return Promise.reject(new Error("next() called multiple times"));
      }
      index = i;
      let fn = middleware[i];
      if (i === middleware.length) fn = next;
      if (!fn) return Promise.resolve();
      try {
        return Promise.resolve(fn(context, dispatch.bind(null, i + 1)));
      } catch (err) {
        return Promise.reject(err);
      }
    }
  };
}
```

---

## 在 Node 中如何读写文件？

1. **Promise 方式（推荐，适合中小文件）**：
   ```javascript
   const fs = require("fs/promises");
   const content = await fs.readFile("./a.txt", "utf8");
   await fs.writeFile("./b.txt", content, "utf8");
   ```
2. **流式读写（适合大文件）**：
   ```javascript
   const fs = require("fs");
   fs.createReadStream("./large.mp4").pipe(fs.createWriteStream("./copy.mp4"));
   ```
3. **同步方式**：`fs.readFileSync` / `fs.writeFileSync`（仅建议用于启动初始化或 CLI 脚本）。

---

## 在 Node 中如何发送请求？

1. **原生 `fetch`（Node 18+ 内置，推荐）**：与浏览器 API 一致，底层基于高性能的 `undici`。
2. **原生 `http` / `https` 模块**：无需第三方依赖，但 API 较为繁琐。
3. **第三方库**：`axios`、`got`、`undici`（性能极佳）。

---

## Node 中服务端框架如何解析 http 的请求体 body？

Node.js 原生 `http.IncomingMessage`（`req`）是一个**可读流（Readable Stream）**，并不会自动解析 body。
服务端框架（如 `body-parser`、`koa-bodyparser`）的解析流程：

1. 读取请求头 `Content-Type`（如 `application/json`、`application/x-www-form-urlencoded`、`multipart/form-data`）和 `Content-Encoding`（如 `gzip`）。
2. 监听 `req` 的 `data` 事件，将收到的 `Buffer` 数据块收集到数组中，同时校验是否超过 `limit` 大小限制。
3. 监听 `end` 事件，使用 `Buffer.concat(chunks)` 拼接完整数据，按编码解压并转为字符串。
4. 根据 `Content-Type` 调用对应的解析器（如 `JSON.parse`、`querystring.parse`），将结果挂载到 `req.body` / `ctx.request.body` 上。

---

## 在 Node 中流 (stream) 分为几类，有哪些应用场景？

Node.js 中的流分为 **4 类**：

1. **Readable（可读流）**：如 `fs.createReadStream`、HTTP 的 `req`。场景：读取大文件、接收请求体。
2. **Writable（可写流）**：如 `fs.createWriteStream`、HTTP 的 `res`。场景：写入日志文件、返回响应体。
3. **Duplex（双工流）**：同时可读可写，读写相互独立，如 `net.Socket`（TCP 套接字）。场景：网络通信。
4. **Transform（转换流）**：特殊的双工流，输出由输入计算转换而来，如 `zlib.createGzip()`、`crypto.createCipheriv()`。场景：流式压缩、加解密。

---

## 请简述下 Node 与浏览器环境中的事件循环

- **浏览器环境**：
  - 只有宏观上的**宏任务队列**（`setTimeout`、DOM 事件、I/O）和**微任务队列**（`Promise.then`、`MutationObserver`）。
  - 每次从宏任务队列取一个任务执行，执行完后清空所有微任务，必要时进行 UI 渲染，再进入下一轮。
- **Node.js 环境**：
  - 由 libuv 实现，分为 **6 个阶段**（timers -> pending -> idle/prepare -> poll -> check -> close）。
  - Node 11+ 后，微任务执行时机与浏览器对齐（每执行完一个宏任务回调即清空微任务），但 Node 多了一个优先级高于 `Promise.then` 的 **`process.nextTick`** 队列，以及处于 `check` 阶段的 **`setImmediate`**。

---

## 在 Node 中如何读取可读流的内容？

1. **使用 `for await...of`（推荐，最简洁）**：
   ```javascript
   for await (const chunk of readableStream) {
     console.log(chunk);
   }
   ```
2. **流动模式（监听 `data` 事件）**：
   ```javascript
   readableStream.on("data", (chunk) => {
     /* 处理 chunk */
   });
   readableStream.on("end", () => {
     /* 读取完成 */
   });
   ```
3. **暂停模式（监听 `readable` 事件）**：手动调用 `readableStream.read()` 拉取数据。
4. **管道转发**：直接 `readableStream.pipe(writableStream)`。

---

## 在 Node 中如何读取大文件的内容？

绝对不能使用 `fs.readFile`（会一次性读入内存导致 OOM），应使用**流式读取**：

- 使用 `fs.createReadStream(filePath, { highWaterMark: 64 * 1024 })` 分块读取。
- 如果大文件是**按行处理的文本文件（如日志、CSV）**，结合内置的 **`readline`** 模块逐行读取：

  ```javascript
  const fs = require("fs");
  const readline = require("readline");

  const rl = readline.createInterface({
    input: fs.createReadStream("./huge.log"),
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    // 逐行处理，内存占用极低
  }
  ```

---

## 有没有使用过 Node 的 inspect 这个核心模块？

**使用过。** `inspector` 模块提供了与 V8 Inspector 协议交互的 API，允许在 Node.js 代码内部以编程方式开启调试会话、采集性能数据。
**常见用途**：

- 在生产环境通过特定信号或内部接口动态触发 **CPU Profile**（`Profiler.start/stop`）和 **Heap Snapshot**（`HeapProfiler.takeHeapSnapshot`），用于在线排查 CPU 飙升和内存泄漏问题，无需重启服务。

---

## 简述一下 GraphQL，它的引进有什么好处？

**简介：**
GraphQL 是由 Facebook 开源的一种用于 API 的**查询语言**和**服务端运行时**，它允许客户端精确地声明自己需要的数据结构。

**好处：**

- **按需获取，避免过度获取（Over-fetching）与获取不足（Under-fetching）**：前端要什么字段，后端就只返回什么字段，减少网络传输体积。
- **聚合多源数据，减少请求次数**：一次请求即可获取嵌套关联的多个资源，非常适合移动端和 BFF 层。
- **强类型 Schema 与自文档化**：Schema 即文档，前后端契约清晰，配合 GraphiQL 等工具可直接调试。
- **平滑演进**：无需维护繁琐的 `/v1`、`/v2` 接口版本，直接新增字段并标记旧字段 `@deprecated` 即可。

---

## GraphQL 的引进有什么风险，以及性能问题？

**风险与挑战：**

- **学习成本与生态改造成本**：团队需要学习 Schema 设计、Resolver 编写及客户端缓存机制。
- **HTTP 缓存失效**：GraphQL 通常只暴露单一 `POST /graphql` 端点，无法直接利用传统的基于 URL 的 HTTP/CDN 缓存（需借助 Persisted Queries 等方案）。
- **安全风险**：恶意客户端可能构造极深嵌套或极其复杂的查询，导致服务端 CPU/内存耗尽（DoS 攻击）。

**性能问题：**

- **N+1 查询问题**：查询列表及其关联子字段时，极易触发大量重复的数据库查询。**解决方案**：使用 **DataLoader** 进行请求级批处理（Batching）和缓存（Caching）。

---

## 当编辑 GraphQL 的 query 时，如何在编辑器中自动补全？

实现自动补全的核心是**将服务端的 GraphQL Schema 提供给编辑器插件**：

1. **获取 Schema**：通过内省查询（Introspection）导出 `schema.graphql` 或 `schema.json` 文件，或直接配置服务端 Endpoint URL。
2. **配置项目文件**：在项目根目录创建 `.graphqlrc.yml`（或 `graphql.config.js`），指定 `schema` 路径和 `documents`（前端 query 文件路径）。
3. **安装编辑器插件**：在 VS Code 中安装官方插件 **GraphQL: Language Feature Support**（或 Apollo GraphQL 插件），即可获得完整的字段自动补全、类型校验和跳转定义功能。

---

## apollo-client 与 react-apollo 在前端应用中扮演什么角色？

- **`@apollo/client`（原 `apollo-client`）**：是框架无关的**核心 GraphQL 客户端状态管理库**。它负责发送 GraphQL 请求（Query/Mutation/Subscription）、管理强大的**规范化内存缓存（Normalized Cache）**、处理乐观更新（Optimistic UI）以及本地状态管理。
- **`react-apollo`**：是 Apollo Client 与 React 之间的**视图绑定层**，提供了 React Hooks（如 `useQuery`、`useMutation`、`useLazyQuery`）和高阶组件，让 React 组件能响应式地订阅数据、管理 `loading` / `error` 状态。
- _注：在 Apollo Client v3+ 中，`react-apollo` 的功能已直接整合进 `@apollo/client` 中，无需单独安装。_

---

## 如何给 GraphQL 设计合理的 Rate Limit？

由于 GraphQL 单一端点下，**一次简单查询和一次复杂嵌套查询的开销天差地别**，传统的“按请求次数（QPS）限流”不再适用，通常需要多维度组合设计：

1. **查询深度限制（Depth Limiting）**：限制 Query 的最大嵌套层级（如最多 5 层），防止循环嵌套攻击（可使用 `graphql-depth-limit`）。
2. **查询复杂度分析（Query Complexity / Cost Analysis）**：为 Schema 中的每个字段分配权重/成本分（例如列表字段成本 = `limit * 子字段成本`），在执行前静态计算本次查询的总复杂度，超过阈值直接拒绝（如使用 `graphql-query-complexity`）。
3. **基于成本的令牌桶限流（Cost-based Rate Limiting）**：像 GitHub GraphQL API 一样，为每个用户/API Key 分配每小时的“积分额度”（如 5000 点/小时），每次请求根据实际复杂度扣除对应点数。
4. **分页强制限制与超时控制**：强制要求列表查询传入 `first`/`limit` 且设置上限，同时对 Resolver 执行设置超时中断。
