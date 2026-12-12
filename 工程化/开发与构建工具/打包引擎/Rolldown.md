# Rolldown 核心原理系统学习路线

Rolldown 是基于 Rust 编写的高性能 JavaScript/TypeScript 打包器（Bundler），旨在统一 Vite 生态中的开发（esbuild）与生产（Rollup）构建管线。学习其核心原理建议遵循**“前置知识 → 宏观管线 → 核心模块源码 → 生态联动”**的渐进路径。

---

## 一、 前置技术栈储备

在深入 Rolldown 源码前，需要掌握以下三个核心技术基石：

1. **Rust 基础与并发模型**
   - 掌握所有权、生命周期、智能指针（`Arc`、`Mutex`、`RwLock`）以及异步运行时（`Tokio`）和并行计算库（`Rayon`）。
   - 理解 **NAPI-RS**：Rolldown 通过 NAPI-RS 将 Rust 核心能力暴露给 Node.js，需要了解 Rust 与 JS 跨语言通信（FFI）的数据序列化开销与线程模型。
2. **Oxc（Oxidation Compiler）工具链**
   - Rolldown 深度依赖 Oxc 作为底层基础设施，包括 `oxc_parser`（AST 解析）、`oxc_resolver`（模块路径解析）、`oxc_transformer`（TS/JSX 语法降级）和 `oxc_minifier`。
   - 建议先单独阅读 `oxc_resolver` 和 `oxc_parser` 的基本用法，理解其零拷贝（Zero-copy）和内存池（Arena Allocation）设计。
3. **打包器通用理论（Rollup & esbuild 设计思想）**
   - **Rollup 理念**：基于 ES Module 静态分析的 Tree-shaking（作用域提升 Scope Hoisting）与标准插件生命周期（`resolveId`、`load`、`transform` 等）。
   - **esbuild 理念**：多阶段并行流水线、高效的 Symbol 符号表设计以及内置的 CommonJS/ESM 互操作（Interop）处理机制。

---

## 二、 宏观架构与打包流水线（Pipeline）

Rolldown 的核心构建流程主要分为三大阶段（Stage），源码集中在 `crates/rolldown/src/stages/` 目录下：

### 1. Scan Stage（扫描与模块图构建阶段）

- **职责**：从入口文件（Entry）出发，并发执行模块解析、加载、转换与 AST 静态分析，最终生成完整的**模块依赖图（Module Graph / DAG）**。
- **核心机制**：
  - **并行调度**：利用异步任务队列并发处理模块的 `resolveId -> load -> transform` 流程，最大化利用多核 CPU。
  - **符号收集（Symbol Scanning）**：遍历 Oxc 生成的 AST，记录每个模块的导入（Import）、导出（Export）以及顶层变量声明，建立跨模块的符号引用关系。
  - **ESM / CJS 互操作**：内置处理 CommonJS 模块的 `require` 和 `module.exports` 包装逻辑，无需额外插件即可混合打包。

### 2. Link Stage（链接与代码分割阶段）

- **职责**：在完整的模块图上进行全局静态分析，确定符号绑定、执行 Tree-shaking 并划分代码块（Chunk）。
- **核心机制**：
  - **符号链接（Symbol Linking）**：将不同模块间的 `import` 与 `export` 关联到同一个底层符号实体，处理命名冲突（变量重命名 / Deconflicting）。
  - **Tree-shaking（摇树优化）**：基于符号的引用图（Reachability）和副作用（Side-effects）标记，剔除未被引用的死代码（Dead Code）。
  - **Code Splitting（代码分割）**：根据静态入口、动态导入（`import()`）以及手动分包规则（`codeSplitting.groups`）计算模块归属，生成 Chunk 图（Chunk Graph）。

### 3. Generate / Render Stage（代码生成与渲染阶段）

- **职责**：将划分好的 Chunk 转换为最终的目标代码（ESM / CJS）并生成 SourceMap。
- **核心机制**：
  - **并行代码渲染**：各个 Chunk 之间相互独立，利用 `Rayon` 进行多线程并行渲染。
  - **作用域提升（Scope Hoisting）**：将同一 Chunk 内的多个模块扁平化合并到同一作用域中，消除模块包装函数开销。
  - **SourceMap 合并**：高效拼接转换（Transform）与最终渲染（Render）阶段的 SourceMap。

---

## 三、 源码阅读与实战路径

### 1. 仓库目录导航

克隆 `rolldown/rolldown` 仓库后，重点关注以下目录：

- `crates/rolldown/`：核心打包器逻辑实现（`bundler`、`stages`、`module_loader`、`chunk_graph` 等）。
- `crates/rolldown_binding/`：基于 NAPI-RS 的 Rust 与 Node.js 胶水层代码。
- `crates/rolldown_plugin/`：插件系统驱动（Plugin Driver）与内置插件实现。
- `packages/rolldown/`：暴露给用户的 TypeScript/JavaScript API 与 CLI 入口。
- `internal-docs/`：官方内部架构设计文档（**必读**，包含生命周期、缓存机制与重构设计细节）。

### 2. 推荐阅读顺序（由浅入深）

1. **第一步：跑通调试环境**
   - 安装 Rust 工具链、Node.js、pnpm 以及命令运行器 `just`。
   - 运行 `just build` 编译 Rust 核心与 Node 绑定包，使用 `just test` 运行测试用例，学会在 VS Code / RustRover 中挂载断点调试单个测试（Test Case）。
2. **第二步：追踪一次最简打包流程**
   - 入口：`crates/rolldown/src/bundler/bundler.rs` 中的 `Bundler::write()` 或 `Bundler::generate()`。
   - 顺着调用栈依次跟踪 `BundleFactory` -> `ScanStage` -> `LinkStage` -> `GenerateStage` 的数据流转。
3. **第三步：深入核心数据结构**
   - 重点阅读 `NormalModule`（普通模块表示）、`ModuleTable`（模块存储表）、`SymbolRef`（符号引用）以及 `Chunk` 的结构体定义。
4. **第四步：研究跨语言插件通信优化**
   - 理解 JS 插件与 Rust 核心通信的开销瓶颈。
   - 学习 **Hook Filters（钩子过滤）** 机制：如何在 Rust 侧通过正则或字符串匹配提前过滤不需要触发的 `load` / `transform` 钩子，避免频繁跨越 Rust-JS 边界。
5. **第五步：学习增量构建与 HMR 原理**
   - 阅读 `ScanStageCache` 与 `rolldown_watcher` 的实现，理解在 Watch 模式或 Vite 开发服务器下如何复用模块图缓存并实现热更新（HMR）。

---

## 四、 学习资源清单

- **官方文档与贡献指南**：[rolldown.rs](https://rolldown.rs/)（重点阅读 _Development Guide_ 和 _Architecture_ 章节）。
- **仓库内部设计文档**：GitHub 仓库中的 `internal-docs/` 目录（第一手的架构演进与设计决策记录）。
- **Oxc 架构文档**：[oxc.rs](https://oxc.rs/)（理解底层 AST、Resolver 和 Transformer 的设计哲学）。
- **对标源码参考**：
  - **esbuild 源码**（Go 语言编写，代码结构极其清晰，Rolldown 的 Link 阶段与符号系统大量借鉴了 esbuild 的设计）。
  - **Rollup 源码**（TypeScript 编写，理解插件接口规范与标准打包输出预期）。
