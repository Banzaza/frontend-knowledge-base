# Qiankun（乾坤）微前端框架深度总结与企业级实战指南

**Qiankun** 是基于 `single-spa` 封装的微前端框架，采用 **HTML Entry + 运行时沙箱（JS Proxy / 快照 + 动态样式表 / Shadow DOM）** 的核心架构。

---

## 一、 核心优势（Pros）

### 1. HTML Entry 接入直观，生态成熟
* **屏蔽打包细节**：直接通过子应用 HTML 入口地址注册，自动拉取并解析 JS/CSS 资源，屏蔽底层构建产物的哈希变化，让子应用保持独立开发与部署的完整形态。
* **生态稳定**：社区沉淀深厚，绝大多数边缘问题都能快速找到成熟解决方案。

### 2. 双模式加载
* **灵活调度**：同时支持基于路由自动触发的 `registerMicroApps`（适合主菜单切换）和手动编程式控制的 `loadMicroApp`（适合多标签页，弹窗内嵌微应用或局部仪表盘卡片）。

### 3. 共享浏览器上下文，全局 UI 与路由体验自然
* **浏览器原生体验一致**：共用同一个地址栏（`window.location`），前进、后退、刷新及分享链接均符合单页应用（SPA）直觉；通过 `activeRule`（如 `/app-order`、`/app-crm`）前缀即可完成路由分发，架构心智简单。

### 4. 同域共享存储与权限统一收口
* **免跨域单点登录**：主子应用运行在同域上下文下，天然共享 `localStorage`、`sessionStorage` 和 `Cookie`，Token 认证无需像 `iframe` 那样处理复杂的跨域透传。
* **基座统一鉴权**：主应用作为统一门户完成登录鉴权、菜单树拉取与全局水印注入，并通过 `props` 或 `initGlobalState` 将用户信息、角色权限列表统一下发给子应用。

### 5. 开箱即用的 JS/CSS 隔离与完备生命周期
* **JS 沙箱**：提供单实例代理沙箱（`LegacySandbox`）、多实例代理沙箱（`ProxySandbox`）以及兼容低版本浏览器的快照沙箱（`SnapshotSandbox`），防止子应用污染全局 `window`。
* **样式隔离**：默认在子应用卸载时自动移除动态插入的 `<style>` / `<link>` 标签，并提供 `strictStyleIsolation`（基于 Shadow DOM）和 `experimentalStyleIsolation`（动态属性选择器前缀）两种增强模式。
* **精细化生命周期与技术栈无关**：完整提供 `bootstrap`、`mount`、`unmount`、`update` 钩子；支持 React、Vue、Angular 甚至原生 JS/jQuery 共存，非常适合大型存量巨石应用的渐进式重构。

---

## 二、 主要缺点与架构局限（Cons）

### 1. 对 Vite 与原生 ESM 支持不友好（最大痛点）
* **底层机制冲突**：Qiankun 依赖通过 `fetch` 拉取子应用脚本源码并在沙箱中 `eval` 执行；而 Vite 开发环境基于浏览器原生 `<script type="module">` 按需加载，两者机制天然冲突。
* **降级成本高**：Vite 项目接入必须依赖第三方插件（如 `vite-plugin-qiankun`）降级构建模式，不仅破坏开发期热更新（HMR）体验，在生产环境或动态路径下也易出现资源加载异常。

### 2. 不原生支持子应用保活（Keep-Alive）与多实例并行
* **切换即销毁**：默认路由模式下，从子应用 A 切换到子应用 B 时，A 的 DOM 和内存状态会被彻底卸载（`unmount`），无法原生保留复杂表单草稿、多页签（Tabs）状态及滚动位置。
* **多应用同屏受限**：主路由模式下同一时刻只能激活一个子应用；若强行使用 `loadMicroApp` 同屏挂载多个带独立路由的子应用，极易引发浏览器 History 事件竞争与路由状态冲突。

### 3. JS 沙箱存在边界与逃逸风险
* **第三方库兼容性问题**：基于 `Proxy` 劫持 `window` 的沙箱在面对动态创建 `<script>` 插入 `document.head` 的 JSONP 请求、高德/百度地图 SDK、富文本编辑器（如 UEditor/TinyMCE）等库时，其内部变量往往会直接逃逸到真实全局 `window` 上。
* **调试链路变长**：由于代码经过沙箱包装与动态执行，报错堆栈定位和断点调试的直观度不如原生模块加载。

### 4. CSS 隔离并非绝对安全
* **全局样式泄漏**：默认动态卸载样式表只能保证“切换后不残留”，子应用运行期间编写的全局样式（如重置 `body`、`html` 或通用类名 `.btn`）依然会污染主应用。
* **增强隔离副作用**：开启 Shadow DOM 隔离后，挂载到外层 `document.body` 的组件库弹窗（如 Ant Design / Element UI 的 Select 下拉框、Tooltip）会脱离 Shadow Root 导致样式丢失；而 `experimentalStyleIsolation` 面对复杂伪类或动态插入的样式也存在覆盖不全的情况。

### 5. 路由模式强耦合与跨应用跳转受限
* **模式与路径强绑定**：主应用与所有子应用的路由模式（`History` 或 `Hash`）必须高度兼容（如主应用用 History 时，子应用也需配置 History 并对齐 `base` 路径）。
* **跨应用跳转受限**：子应用内部的 `router.push('/detail')` 仅能在自身 `base` 范围内跳转，无法直接跳往其他子应用；若直接调用原生 `window.history.pushState` 又容易绕过主应用路由守卫。

### 6. 权限颗粒度割裂与并发 401 冲突
* **前后端鉴权不同步**：基座只能控制“菜单级/应用级”入口权限，子应用内部的“按钮级指令（如 `v-permission`）”和“接口级鉴权”分散在各子仓库中，容易出现主应用菜单放行但子应用内部路由 403/404 的割裂现象。
* **Token 过期并发冲突**：当子应用同时发起多个并发请求且 Token 恰好过期时，若主子应用各自拦截 401 响应，极易引发多次重复跳转登录页甚至死循环。

### 7. 子应用改造成本较高与公共依赖复用弱
* **改造侵入性强**：相比 Wujie（无界）等基于 `iframe + WebComponent` 的方案，Qiankun 要求子应用修改入口文件导出生命周期钩子、改造路由 `base`、配置构建工具 `libraryTarget: 'umd'` 与 `publicPath`，且静态资源均需严格配置 CORS 跨域头。
* **依赖复用能力弱**：不同于 Module Federation 的运行时模块共享与版本协商，Qiankun 各子应用通常各自打包基础依赖（如 Vue/React、UI 库）；若想提取公共依赖，只能退回到传统的 `externals` + CDN 全局变量方案，版本管理较繁琐。

---

## 三、 实际业务高频“深坑”与标准解决方案

### 坑点 1：多页签（Keep-Alive Tabs）切换导致页面状态全丢
* **业务现象**：用户在“订单子应用”填了一半表单，切到“商品子应用”查询后再切回，表单被清空且页面重新初始化。
* **解决方案（路由级伪保活 + CSS 显隐控制）**：
  1. 放弃自动销毁的 `registerMicroApps`，改用 **`loadMicroApp` 手动管理子应用实例**。
  2. 主应用维护一个已加载子应用的实例缓存池（`Map<appName, MicroApp>`）。
  3. 切换页签时，不再调用 `app.unmount()`，而是通过切换对应挂载容器的 `display: none / block` 控制显隐；仅当用户主动关闭该子应用的所有页签时，才真正调用 `unmount()` 释放内存。
  *(注：建议限制同时驻留内存的子应用实例上限为 3～4 个，防止内存溢出，Vue2中同组件多实例的情况，还要使用自定义的 keep-alive 组件)*。

### 坑点 2：主子应用路由守卫“打架”或子应用内部 404 失控
* **业务现象**：主子应用各自在 `router.beforeEach` 校验权限导致双重鉴权甚至死循环；或访问不存在的子路径（如 `/app-order/not-exist`）时，基座匹配成功但子应用未匹配路由导致白屏。
* **解决方案（分层守卫 + 统一兜底）**：
  1. **职责分离**：主应用全局守卫**只负责登录态（Token 校验）和一级应用权限**；子应用守卫**只负责自身业务初始化与内部权限**，仅在独立运行时才启用完整登录重定向（通过 `window.__POWERED_BY_QIANKUN__` 区分）。
  2. **统一 404 路由**：子应用内部配置通配符路由 `path: '/:pathMatch(.*)*'`，在微前端环境下触发时，调用主应用下发的 `props.onNotFound()` 通知基座统一渲染全局 404 页面。

### 坑点 3：动态权限菜单下刷新页面白屏
* **业务现象**：用户在子应用深层页面（如 `/app-crm/customer/123`）按 `F5` 刷新，此时主应用异步权限接口尚未返回、Qiankun 尚未注册子应用，导致路由匹配失败直接白屏或跳入 404。
* **解决方案（异步注册阻断机制）**：
  1. **先鉴权，后启动**：主应用在根组件挂载时先请求菜单与权限树，动态生成路由并完成 `registerMicroApps` 注册。
  2. **延迟调用 `start()`**：务必在**所有子应用注册完成且主应用挂载容器 DOM 渲染就绪后**，再执行 `start()`。
  3. 在权限接口返回前，主应用全局展示骨架屏（Skeleton）或 Loading 遮罩，阻断路由过早匹配 404。

### 坑点 4：子应用静态资源（图片、字体、异步 Chunk）404 报错
* **业务现象**：子应用独立访问正常，嵌入主应用后懒加载路由 JS 或本地图片加载失败，请求域名变成了主应用的地址。
* **解决方案（动态运行时 `publicPath` 注入）**：
  * 在子应用 `src` 目录下新建 `public-path.js`，并在入口文件 `main.js` 的**最顶部**（所有业务模块 `import` 之前）引入：
    ```javascript
    if (window.__POWERED_BY_QIANKUN__) {
      // 动态将 Webpack 运行时资源路径修正为子应用自身的部署地址
      __webpack_public_path__ = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
    }
    ```
  * Nginx 网关层必须为子应用静态资源配置完整的 CORS 响应头（`Access-Control-Allow-Origin`）。

### 坑点 5：全局事件监听器与定时器泄漏，引发跨应用幽灵 Bug
* **业务现象**：子应用 A 在 `window` 或 `document` 上绑定了 `keydown` 快捷键或轮询定时器 `setInterval`，切换到子应用 B 后按快捷键仍触发 A 的逻辑甚至报错。
* **解决方案（生命周期强制回收 + 规范约束）**：
  * Qiankun 沙箱仅能自动回收部分 `window.addEventListener`，对 `document` 级事件、第三方实例（ECharts、WebSocket）及闭包定时器无法自动清理。
  * 在子应用导出的 `unmount` 钩子中**必须显式执行清理清单**：销毁 Vue/React 根实例、断开 WebSocket、销毁图表实例并取消全局状态订阅。

### 坑点 6：跨应用跳转与主子应用通信变成“面条代码”
* **业务现象**：子应用频繁调用 `setGlobalState` 导致状态来源不可追踪、覆盖冲突；使用 `location.href` 跨应用跳转导致整页刷新体验割裂。
* **解决方案（契约化通信 + 路由桥接器）**：
  1. **弃用重度全局状态**：`initGlobalState` 仅用于传递极低频、只读的基础上下文（如 `userInfo`、`theme`、`token`）；跨应用业务联动改用自定义发布订阅事件（`CustomEvent`）或 URL Query 传参。
  2. **封装统一路由跳转 SDK**：主应用通过 `props` 向子应用注入 `navigateTo(targetUrl)` 方法，内部统一调用主应用路由实例（`mainRouter.push`）或 `window.history.pushState` 实现无刷新跨应用跳转。

---

## 四、 选型参考与上线前自检清单

### 1. 技术选型参考

| 维度 | 评估结论 |
| :--- | :--- |
| **最适合的场景** | 技术栈以 **Webpack** 为主、存在历史存量系统需要渐进式重构、团队已有成熟 Qiankun 基建沉淀的中后台项目。 |
| **不建议的场景** | 全新项目且技术栈统一（优先选 **Module Federation 2.0** 或 **Monorepo**）；重度使用 **Vite**、强依赖子应用状态保活（Keep-Alive）或接入大量老旧非标系统（优先选 **Wujie**）。 |

### 2. 落地架构自检清单（Checklist）

1. **独立运行能力**：任何子应用脱离主应用基座直接访问自身域名时，仍能完整完成登录、鉴权与核心业务闭环（通过 `window.__POWERED_BY_QIANKUN__` 切换外壳显隐）。
2. **样式防污染基线**：主应用与各子应用的 UI 组件库（如 Ant Design / Element Plus）已配置不同的 `prefixCls` 样式前缀，避免弹窗层级（`z-index`）与基础样式互相覆盖。
3. **异常隔离兜底**：主应用已注册 `addGlobalUncaughtErrorHandler` 全局异常捕获，确保单个子应用加载超时或脚本报错时，仅在内容区展示局部错误提示，不拖垮整个基座导航。
4. **Nginx 路由与缓存配置**：主子应用在 History 模式下均已配置 `try_files $uri $uri/ /index.html;`；所有子应用的 `index.html` 均已配置 `Cache-Control: no-cache` 防止发版后加载旧版入口。
5. **同源 Cookie 与请求拦截**：主子应用统一封装 Axios 请求库，Token 过期（401）拦截逻辑统一收口至主应用回调处理，避免并发请求重复触发登出。
