# Module Federation（模块联邦）架构全景指南：优缺点、核心场景与实战避坑

**Module Federation（模块联邦）** 最初由 Webpack 5 引入，现已演进为独立于构建工具的去中心化分布式模块加载规范（以 **MF 2.0 / `@module-federation/enhanced`** 为代表，全面支持 Rspack、Webpack 5、Vite 等）。与 Qiankun、Wujie 的“容器隔离”思路不同，它通过**运行时原生模块加载 + 共享依赖池（Shared Scope）**实现微前端与跨应用模块集成，允许独立构建、独立部署的前端应用在运行时动态加载和共享彼此的组件、Hooks、工具函数乃至完整子应用。

---

## 一、 核心优势与架构局限（全局视角）

### 1. 核心优势（Pros）

- **极致的性能表现（零运行时沙箱损耗）**
  - **原生模块级执行**：不依赖 `iframe`、`Proxy` 沙箱或字符串 `eval` 解析，远程模块在运行时直接作为原生代码加载到当前应用上下文中执行，运行性能、内存占用与单体应用几乎完全一致。
  - **智能分包与预加载**：通过 `mf-manifest.json` 清单机制实现并行资源拉取与精准预加载，避免传统原生 ESM 链式加载导致的网络请求瀑布流（Waterfall）问题。
- **业界最强的公共依赖复用与版本协商能力**
  - **单例复用（Singleton）**：通过 `shared` 配置将 React、Vue、Router、UI 组件库等核心依赖声明为全局单例，主子应用在运行时共享同一份内存实例，彻底消除重复下载与解析开销。
  - **语义化版本管理**：内置版本比对与降级机制（`requiredVersion`、`strictVersion`），团队间依赖存在小版本差异时可自动复用高版本，不兼容时安全回退加载各自版本，防止运行时崩溃。
- **最灵活的代码共享粒度**
  - **打破“应用级”限制**：支持**应用级、页面级、业务组件级、自定义 Hooks 乃至纯函数工具级**的任意粒度动态暴露（`exposes`）与消费（`remotes`），兼顾业务复用与团队自治。
- **MF 2.0 带来的现代化开发体验（DX）**
  - **跨构建工具互调**：通过 `@module-federation/enhanced`，支持 **Rspack、Webpack 5、Vite** 等多种构建工具跨栈互调。
  - **动态 TypeScript 类型同步**：运行时支持自动拉取并热更新远程模块的 `.d.ts` 类型定义文件，本地开发消费远程组件时即可获得完整的类型提示与校验。
  - **专属调试工具与容错钩子**：提供官方 Chrome DevTools 扩展，支持可视化查看模块依赖图谱、在线环境模块代理到本地调试；内置运行时加载生命周期钩子，便于实现加载失败时的优雅降级（Fallback）。

### 2. 主要局限与约束（Cons）

- **无内置 JS 与 CSS 运行时隔离（核心短板）**
  - **全局作用域共享**：所有联邦模块运行在同一个 `window` 与主文档流中。若某个子模块修改了全局变量、污染了原型链、未清理全局事件监听或产生未捕获异常，会直接影响整个宿主应用的稳定性。
  - **样式污染风险**：无内置 Shadow DOM 或 Scoped CSS 沙箱，若团队未严格执行 CSS Modules、Tailwind CSS 前缀或组件库命名空间隔离规范，不同模块的同名 CSS 类会直接互相覆盖。
- **不适合异构技术栈混杂场景**
  - 虽然技术上可通过 Bridge 在同一页面挂载 Vue 3 与 React 18 模块，但多套框架并存不仅无法复用核心依赖（丧失模块联邦最大优势），还会使路由抢占、全局状态冲突与样式体系协调复杂度陡增，因此更适合**技术栈统一**的团队。
- **对工程化治理与版本规范要求极高**
  - **破坏性变更风险**：远程模块为运行时动态拉取，若提供方（Provider）在未通知消费方（Host）的情况下修改暴露组件的 `Props` 接口签名或删除导出方法，可能直接导致线上宿主应用运行时报错。
  - **配置与心智负担**：开发者需深入理解 `exposes`、`remotes`、`shared`、`eager` 等概念，并对多仓库联调、CI/CD 发布顺序及错误边界（Error Boundary）兜底有较强的工程把控力。
- **跨源调试与安全合规约束**
  - **静态资源跨域与网关治理**：远程模块的 `remoteEntry.js` 和 `mf-manifest.json` 必须正确配置 CORS 跨域头与缓存策略（入口清单通常需禁用强缓存以保证动态更新生效）。
  - **内网与合规限制**：在金融、军工等内网隔离环境中无法依赖外部公共 CDN 托管共享模块，必须自建内部制品库与统一的静态资源分发网关。

---

## 二、 三大核心业务场景深度解析

### 1. 多应用集成（Application Integration）

- **核心优势**：
  - **组件级 + 应用级双模式**：既可暴露纯 UI 组件、Hooks 或工具函数实现细粒度复用，也可借助官方 Bridge 工具链（`@module-federation/bridge-react`、`@module-federation/bridge-vue3`）将完整子应用打包为应用级模块挂载。
  - **同屏多模块原生协同**：多个远程模块在同一页面中属于同一个前端运行时，天然支持同屏任意组合渲染，状态保持（Keep-Alive）可直接复用宿主框架原生能力（如 React Activity / Vue `<KeepAlive>`）。
- **核心劣势**：缺少容器级沙箱保护，子模块的内存泄漏或未捕获异常存在击穿主应用的风险；跨框架集成的适配与维护成本高。

### 2. 权限管理（Authentication & Authorization）

- **核心优势**：
  - **原生共享登录态与 Context**：主子应用运行在同一个浏览器上下文及 React/Vue 运行时树中，不仅共享 `localStorage` 与 `Cookie`，还能直接通过共享的 Auth SDK 或 React Context 实时读取用户身份、Token 与角色权限树，无需跨沙箱消息同步。
  - **组件级动态权限按需加载**：结合运行时动态加载 API（`loadRemote`），主应用可根据用户权限动态决定是否拉取高权限模块（如财务报表、风控工作台），无权限用户连对应的 JS Chunk 都不会下载，兼顾安全性与首屏性能。
- **核心劣势**：
  - **权限上下文单例依赖强**：若依赖共享的 Auth 模块或 Context 传递权限，一旦 `shared` 版本协商失败导致内存中存在两份 Auth 实例，会出现“主应用已登录，但远程组件读取到的用户信息为 `undefined`”的隐蔽 Bug。
  - **鉴权边界易模糊**：细粒度组件被多处复用时，若未约定由宿主拦截还是组件内部自检，容易引发接口 403 报错或权限校验重复执行。

### 3. 路由方案（Routing Architecture）

- **核心优势（两种成熟路由范式）**：
  1. **路由表合并模式（Route Merging）**：子应用直接暴露路由配置数组（如 `createCalculatorRoutes()`），由主应用路由表在运行时动态挂载到统一布局（Layout / `<Outlet />`）下，共享同一个全局 Router 实例，切换体验完全原生。
  2. **Bridge 路由代理模式**：通过 `@module-federation/bridge-react` 等官方桥接器，子应用保留独立的内部路由实例，由 Bridge 自动注入 `basename` 并协调主子路由同步，支持子应用独立开发与嵌入运行无缝切换。
- **核心劣势**：
  - **双路由实例抢占 History 风险**：若未使用 Bridge 代理且未合并路由表，主子应用各自实例化 `BrowserRouter` / `createWebHistory`，后执行的路由监听器会干扰先注册的导航拦截逻辑，导致前进/后退异常或路由死循环。
  - **路由库版本高度敏感**：`react-router`、`vue-router` 高度依赖内存引用一致性，主子应用主版本不一致极易导致 `useNavigate`、`useParams` 找不到上下文而崩溃。

---

## 三、 实战高频“深坑”与标准解决方案

### 坑点 1：核心框架或子路径依赖单例配置遗漏，导致 Hooks 报错或上下文丢失

- **业务现象**：控制台抛出 `Invalid hook call`、`Cannot read properties of null (reading 'useContext')`，或 React 18/19 下已配置 `shared: { 'react-dom': { singleton: true } }`，运行时依然加载了两份 React 实例导致白屏。
- **根因解析**：React 18+ 的 `createRoot` 位于子路径 `react-dom/client` 中，仅声明 `'react-dom'` 不会匹配其子路径导出，导致加载多份副本并破坏 Context 引用一致性。
- **解决方案（尾斜杠前缀匹配 + 严格单例声明）**：
  - 在所有主子应用的 `shared` 配置中，对存在子路径导出的核心库使用**尾斜杠（Trailing-slash）**声明全局单例：
    ```javascript
    shared: {
      react: { singleton: true, requiredVersion: '^18.2.0' },
      'react-dom/': { singleton: true, requiredVersion: '^18.2.0' }, // 覆盖 react-dom/client
      'react-router-dom': { singleton: true, requiredVersion: '^6.20.0' },
    }
    ```
  - _注意_：若使用 `@module-federation/bridge-react` 并开启 `enableBridgeRouter: true`，则**不要**将 `react-router-dom` 设为 `shared`，交由 Bridge 内部自动代理路由上下文。

### 坑点 2：某个远程模块（Remote）发版报错或服务宕机，导致整个主应用“连坐白屏”

- **业务现象**：子应用单独发版出现语法错误，或其静态资源 CDN 临时返回 500/404，导致用户打开主应用首页时整个页面白屏崩溃。
- **根因解析**：浏览器原生动态 `import()` 失败后会缓存失败的 Promise，且缺乏超时重试与降级隔离，异常向上冒泡会直接击穿宿主应用根组件树。
- **解决方案（运行时容错拦截 + 局部 ErrorBoundary 兜底）**：
  1. **封装带重试与降级的加载器**：使用 MF 2.0 运行时钩子（`errorLoadRemote`）或 `createRemoteAppComponent` 的 `fallback` 属性，在加载失败时返回安全的兜底组件（Fallback UI）。
  2. **组件级错误边界隔离**：所有远程模块外层必须包裹 React `ErrorBoundary` 或 Vue `onErrorCaptured`，将故障半径严格限制在单个微应用区域内。

### 坑点 3：多子应用路由冲突或使用 Bridge 时子路径跳转异常

- **业务现象**：子应用 A 和 B 都定义了 `/settings` 路由导致合并覆盖；或子应用内部调用 `navigate('/detail')` 时直接跳到了主应用根路径 `https://host.com/detail`，丢失了 `/app-order` 前缀。
- **解决方案（命名空间隔离 + Bridge `basename` 注入）**：
  1. **强制一级路由命名空间**：所有子应用路由必须挂载在专属一级前缀下（如 `/order/*`、`/crm/*`），严禁注册无前缀的根路径通配符。
  2. **统一路由驱动方式**：采用 Bridge 接入完整子应用时由主应用自动注入 `basename`；跨子应用跳转统一调用主应用注入的跨应用导航方法或使用完整路径跳转。

### 坑点 4：构建期写死 `remotes` 线上地址，导致多环境（Dev / Test / Prod）发布困难

- **业务现象**：在构建配置文件中硬编码了生产环境 `mf-manifest.json` 地址，每次代码从测试环境晋升到预发、生产环境都必须重新打包主应用，违背“一次构建、多环境部署”原则。
- **解决方案（MF 2.0 运行时动态注册 `init` / `registerRemotes`）**：
  - 放弃在构建期硬编码远程地址，改用 `@module-federation/enhanced/runtime` 在主应用启动时根据环境配置接口动态注册：

    ```javascript
    import { init, loadRemote } from "@module-federation/enhanced/runtime";

    // 根据当前环境接口下发的清单动态初始化
    init({
      name: "host_app",
      remotes: [
        {
          name: "order_app",
          entry: window.__APP_CONFIG__.ORDER_REMOTE_URL, // 动态环境地址
        },
      ],
    });
    ```

### 坑点 5：全局状态共享失控（Shared State Chaos）与样式互相覆盖

- **业务现象**：多个团队直接读写同一个全局 Redux/Zustand Store，某子应用修改数据结构导致其他子应用崩溃；或远程模块引入全局样式（如重置 `.ant-btn` 或 `table`）破坏同屏其他模块布局。
- **解决方案（状态域隔离 + 工程化样式前缀）**：
  1. **状态最小化共享**：各子应用维护独立的局部 Store；跨应用仅共享只读全局上下文（用户信息、主题、权限），跨模块业务联动统一通过原生 `CustomEvent` 或轻量事件总线通信。
  2. **强制样式命名空间**：脚手架层强制开启 CSS Modules，或为 Tailwind CSS 配置应用级专属前缀（如 `prefix: 'order-'`）；UI 组件库统一通过 `ConfigProvider` 配置独立的 `prefixCls`。

### 坑点 6：远程模块发布新版本后，浏览器因缓存加载旧代码甚至 Chunk 404

- **业务现象**：子应用发布新版本后，未刷新页面的在线用户点击菜单加载该子应用时，因浏览器强缓存读取了旧版 `mf-manifest.json`（或 `remoteEntry.js`），去请求已被服务器清理的旧哈希 Chunk 文件，引发 404 报错。
- **解决方案（入口文件协商缓存 + 静态资源保留窗口）**：
  1. **入口清单禁用强缓存**：在 Nginx / CDN 网关层，对所有微应用的 `mf-manifest.json`、`remoteEntry.js` 及 `index.html` 强制配置 `Cache-Control: no-cache, no-store, must-revalidate`；带内容哈希的普通 JS/CSS Chunk 则配置长期强缓存（`max-age=31536000`）。
  2. **构建产物保留历史版本**：OSS/CDN 部署脚本在上传新版本时，保留最近 2～3 个历史版本的哈希 Chunk 文件（延迟 24 小时清理），确保停留在旧页面的在线用户在懒加载子路由时仍可正常拉取对应 Chunk。

---

## 四、 架构选型参考与上线前自检清单

### 1. 技术选型参考

| 维度             | 评估结论                                                                                                                                                                                                                  |
| :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **最适合的场景** | **全新项目且技术栈统一**（如全员 React 或全员 Vue 3）、具备良好前端工程化规范、核心诉求是**跨团队业务组件动态共享、独立部署发布与极致首屏性能**的大型前端架构（推荐直接使用 **Rspack / Vite + Module Federation 2.0**）。 |
| **不建议的场景** | 需要整合大量**老旧异构系统**（如 jQuery/Vue 2 混用）、团队边界松散且**无法约束全局样式与代码规范**（优先选 **Wujie**）；或者不同模块**不需要独立部署**（优先选 **Monorepo**）。                                           |

### 2. 落地架构上线前自检清单（Checklist）

1. **核心单例与子路径检查**：React / Vue 等核心框架已配置 `singleton: true`；若使用 React 18+，已配置 `'react-dom/': { singleton: true }` 确保 `react-dom/client` 正确共享。
2. **契约与类型自动同步**：已启用 MF 2.0 的自动 `.d.ts` 类型生成与拉取机制（`dts: true`），确保消费方在开发期能实时感知远程模块 Props 的变更，避免线上接口签名不匹配。
3. **动态 `publicPath` 适配**：所有子应用构建配置中已设置 `output.publicPath = 'auto'`，确保子应用内部的异步 Chunk、图片和字体资源始终从子应用自身的 CDN 域名加载，而非误请求主应用域名。
4. **全链路错误边界兜底**：所有 `loadRemote` 调用与 `createRemoteAppComponent` 均已配置加载中骨架屏（`loading`）和加载失败降级视图（`fallback`），杜绝单点故障拖垮全局。
5. **网关缓存与 CORS 策略**：所有远程模块的静态资源均已放行 CORS 跨域头，且入口清单文件（`mf-manifest.json` / `remoteEntry.js`）已配置 `no-cache` 策略保证发版实时生效。
