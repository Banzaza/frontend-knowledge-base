# Vite 核心原理系统学习路线

学习 Vite 原理的最佳路径是：**建立宏观认知 → 拆解五大核心模块 → 手写 Mini-Vite 验证 → 阅读官方源码**。建议按以下四个阶段循序渐进：

---

## 第一阶段：建立宏观认知（理解“为什么快”）

在看源码之前，先通过对比传统打包工具（如 Webpack）理解 Vite 的架构设计初衷：

1. **Bundle（打包） vs Bundleless（无打包）**
   - **传统模式**：启动时必须从入口文件递归解析所有依赖、编译并打包成 Bundle，项目越大启动越慢。
   - **Vite 模式**：利用现代浏览器原生支持 **ES Modules (`<script type="module">`)** 的特性，启动 Dev Server 时不做全量打包，而是**按需编译**——浏览器请求哪个模块，服务器才实时编译并返回哪个模块。
2. **双引擎架构（开发与生产分离）**
   - **开发环境**：基于 **esbuild**（Go 语言编写，极快）进行依赖预构建，配合基于 **Connect** 的开发服务器提供原生 ESM 服务。
   - **生产环境**：使用 **Rollup**（或新一代的 **Rolldown**）进行打包，以获得更成熟的 Tree-shaking、代码分割（Code Splitting）和资源优化能力。

---

## 第二阶段：攻克五大核心模块（逐个击破）

将 Vite 的内部机制拆分为以下 5 个独立专题进行深度学习：

### 1. 依赖预构建（Dependency Pre-Bundling）

- **为什么需要**：
  1. **协议兼容**：将 `node_modules` 中的 CommonJS / UMD 模块转换为浏览器可识别的 ESM 格式。
  2. **性能优化**：把包含成百上千个小文件的依赖（如 `lodash-es`）合并为单个模块，避免浏览器瞬间发起海量 HTTP 请求导致网络拥塞。
- **关键点**：`esbuild` 扫描入口依赖、缓存机制（`node_modules/.vite` 下的 `_metadata.json` 与强缓存 HTTP 头 `max-age=31536000,immutable`）。

### 2. 开发服务器与请求拦截（Dev Server & Transform）

- **核心流程**：
  1. 启动 HTTP 服务器（基于 `connect` 中间件机制）。
  2. 拦截浏览器发出的请求（如 `/src/main.tsx`、`/@modules/vue`、`/@vite/client`）。
  3. **路径重写（Import Analysis）**：浏览器无法直接识别裸模块（如 `import { ref } from 'vue'`），Vite 会将其路径重写为 `/node_modules/.vite/deps/vue.js?v=xxx` 等合法路径。
  4. **按需编译**：针对 `.ts`、`.jsx`、`.vue`、`.css` 等文件实时转译为标准 JS/ESM 返回给浏览器。

### 3. 模块依赖图（Module Graph）

- **核心概念**：Vite 在服务端维护了一张基于内存的 `ModuleGraph`（包含 `ModuleNode` 节点），记录每个模块的 URL、文件路径、导入者（`importers`）和被导入者（`importedModules`）。
- **作用**：它是实现按需缓存失效和精准热更新（HMR）的数据基础。

### 4. 插件机制（Plugin Container）

- **设计精髓**：Vite 复用并扩展了 Rollup 的插件接口（通过内部的 `PluginContainer` 模拟 Rollup 的构建生命周期）。
- **必学钩子**：
  - **通用钩子**（开发与生产都执行）：`options`、`buildStart`、`resolveId`、`load`、`transform`、`buildEnd`、`closeBundle`。
  - **Vite 独有钩子**：`config`、`configResolved`、`configureServer`、`transformIndexHtml`、`handleHotUpdate`。

### 5. 模块热更新（HMR 机制）

- **完整链路**：
  1. **注入客户端**：在 `index.html` 中自动注入 `/@vite/client` 脚本，建立与服务端的 **WebSocket** 连接。
  2. **监听变更**：服务端通过 `chokidar` 监听文件修改。
  3. **寻找 HMR 边界**：根据 `ModuleGraph` 向上冒泡查找调用了 `import.meta.hot.accept()` 的模块（即 HMR 边界）；若一直冒泡到根节点仍未找到，则触发页面全量刷新（Full Reload）。
  4. **精准替换**：服务端通过 WebSocket 推送更新信息，`/@vite/client` 收到后通过动态 `import()` 加时间戳参数重新拉取变动模块并执行局部替换回调。

---

## 第三阶段：动手实战（从 0 到 1 写一个 Mini-Vite）

**“看十遍不如写一遍”**，建议用 Node.js 在 300~500 行代码内实现一个极简版 Vite，按以下顺序迭代：

1. **Step 1**：使用 `connect` 搭建静态文件服务器，返回 `index.html`。
2. **Step 2**：拦截 `.js` / `.ts` 请求，使用 `es-module-lexer` 解析 AST 中的 `import` 语句，将裸模块路径重写为 `/@modules/xxx`（或使用 `esbuild` 预构建到缓存目录）。
3. **Step 3**：支持编译 `.css`（将 CSS 包装成创建 `<style>` 标签的 JS 脚本返回）和 `.vue`（利用 `@vue/compiler-sfc` 拆解 template/script/style）。
4. **Step 4**：引入 `chokidar` 和 `ws`（WebSocket），实现文件修改后向前端推送更新消息，完成基础 HMR。

---

## 第四阶段：阅读官方源码技巧

当你跑通了 Mini-Vite 后，再克隆 `vitejs/vite` 仓库阅读源码，重点关注 `packages/vite/src/node/` 目录：

- **调试技巧**：在自己的 Demo 项目中使用 `pnpm link` 链接本地编译的 Vite 源码，或者直接在 VS Code 中开启 **JavaScript Debug Terminal**，在 `node_modules/vite/dist/node/chunks/` 关键函数处打断点单步调试。
- **核心源码入口清单**：
  - `cli.ts` → 命令行参数解析与启动入口
  - `server/index.ts` → `createServer` 核心逻辑（中间件注册、Watcher 初始化）
  - `optimizer/index.ts` → 依赖预构建核心逻辑
  - `server/pluginContainer.ts` → 插件容器调度实现
  - `server/transformRequest.ts` → 模块解析、加载、转换管线
  - `server/hmr.ts` & `client/client.ts` → 服务端与客户端 HMR 通信及边界查找
