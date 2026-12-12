# Wujie（无界）微前端框架深度解析：架构优劣、核心场景与实战避坑

**Wujie（无界）** 是基于 **WebComponent 容器 + 同源 `iframe` 沙箱** 的微前端框架。其核心设计是将子应用的 JS 运行在同源空白 `iframe` 中以实现原生隔离，同时劫持 `iframe` 的 DOM 操作并代理渲染至主应用的 `WebComponent`（Shadow DOM）中。

本文将从全局优缺点、核心业务维度、高频“深坑”解决方案及上线自检清单四个方面进行系统梳理。

---

## 一、 全局核心优缺点总览

### 1. 核心优势（Pros）

- **近乎完美的原生 JS 与 CSS 隔离**：
  - **JS 天然隔离**：每个子应用拥有独立的 `iframe` 运行时上下文（独立的 `window`、`document`、`location` 和 `history`），彻底杜绝全局变量污染与第三方库冲突，无需像 `Proxy` 沙箱那样处理边界逃逸问题。
  - **CSS 严格隔离**：视图渲染在 `WebComponent` 的 Shadow DOM 内部，主子应用样式天然互不干扰，全局标签重置样式也不会产生泄漏。
- **子应用改造成本极低（近乎零侵入）**：无需修改 Webpack/Vite 的构建输出格式（如 `umd`），无需导出特定生命周期钩子，也无需修改路由 `base` 配置。只需静态资源支持跨域访问（CORS），即可直接接入 jQuery、原生 HTML、Vue 2、AngularJS 等遗留系统。
- **对 Vite 与现代构建工具原生友好**：子应用在独立 `iframe` 中通过原生浏览器机制加载脚本，完美支持 Vite 开发环境的 `<script type="module">`（ESM）及生产构建产物，无需降级插件。
- **原生支持应用保活（`alive: true`）与同屏多实例**：开启保活后，切换路由仅隐藏 `WebComponent` 视图，后台 `iframe` 中的 JS 实例与 DOM 树完整保留，切回时秒开且不丢失表单数据与滚动位置；同时支持单页挂载多个独立运行的子应用。
- **解决传统 `iframe` 固有痛点**：DOM 渲染在主应用文档流内，弹窗与全屏不受局部容器限制；路由状态可映射至主应用 URL Query 实现刷新恢复；同源环境下支持 `EventBus`、`props` 乃至内存对象共享通信。

### 2. 主要局限（Cons）

- **内存与首屏实例化开销较高**：每个激活或保活的子应用均维护完整的 `iframe` 窗口上下文及 JS 运行环境；若同屏渲染或长期保活大量重型子应用（如超过 5 个），浏览器内存占用会明显高于无沙箱方案（如 Module Federation），低端设备上首屏初始化也有一定运行时开销。
- **Shadow DOM 带来的第三方组件库兼容副作用**：部分第三方 UI 组件库或富文本编辑器在 Shadow DOM 内部向 `document` 挂载全局监听或依赖外层 `window` 视口计算定位时，易出现浮层偏移或点击外部不关闭；此外，`@font-face` 自定义字体在 Shadow DOM 内部可能失效。
- **公共依赖复用能力较弱**：各子应用在隔离的 `iframe` 中默认各自加载独立的框架运行时（如各自加载一份 Vue/React），难以像 Module Federation 那样实现精细化的运行时单例共享（若强行共享构造器，易触发跨 `iframe` 原型链 `instanceof` 判断失效）。
- **浏览器兼容性受限**：强依赖浏览器原生支持 **WebComponent（Custom Elements + Shadow DOM）** 与 **ES6 `Proxy`**，无法兼容 IE 等老旧浏览器内核（降级模式下会退化为普通 `iframe` 体验）。

---

## 二、 三大核心落地维度的优劣势拆解

### 1. 多应用集成（Application Integration）

- **优势**：支持真正的同屏多实例共存（如左侧导航 + 中间主工作区 + 右侧悬浮助手微应用），全局变量、定时器与路由互不干扰；结合 `alive: true` 可实现多页签场景下的状态无缝保留。
- **劣势**：保活实例过多时内存攀升明显；多子应用各自加载依赖包导致首屏总带宽开销高于模块联邦方案。

### 2. 权限管理（Authentication & Authorization）

- **优势**：
  - **同源存储天然互通**：Wujie 要求主子应用同源（或通过反向代理收敛至同源），天然共享 `localStorage`、`sessionStorage` 和 `Cookie`，Token 认证无需复杂的 `postMessage` 握手。
  - **响应式权限下发**：主应用可通过 `props` 静态注入用户信息与权限码，也能通过内置 `bus` 事件总线在切换租户或角色时实时通知所有存活子应用刷新权限。
- **劣势**：
  - **多上下文拦截器割裂**：同屏存在多个活跃/保活子应用时，各 `iframe` 拥有独立的 Axios/Fetch 实例，Token 过期时并发请求易各自触发 401 拦截，引发重复弹窗或多次重定向登录页。
  - **细粒度权限分散**：基座仅能收口菜单与入口权限，子应用内部的按钮级、接口级权限校验需各团队自行维护，主子权限模型不统一时易产生偏差。

### 3. 路由方案（Routing Architecture）

- **优势**：
  - **不抢占主应用地址栏**：子应用的 `history` 操作全部发生在各自 `iframe` 内部，不会与主应用或同屏其他子应用争夺 `window.location.pathname`。
  - **路由状态同步与刷新恢复（`sync: true`）**：开启后，Wujie 自动将子应用内部路由路径编码映射到主应用 URL 的 Query 参数中（如 `https://host.com/portal?order=%2Fdetail%2F101`），浏览器前进、后退及 `F5` 刷新均可精确恢复状态。
- **劣势**：
  - **URL 形态冗长且易污染**：多子应用同时开启 `sync: true` 会导致主应用 Query 过长；菜单切换时若未清理旧参数，URL 会携带脏参数。
  - **保活模式下的路由切换差异**：`alive: true` 模式下子应用仅在首次加载时挂载一次，后续主应用切换菜单进入该子应用其他页面时**不会重新触发初始化挂载**，必须通过 `bus` 消息驱动子应用内部路由跳转。

---

## 三、 实际业务高频“深坑”与标准解决方案

### 坑点 1：Shadow DOM 导致第三方组件库弹窗偏移、遮罩异常或点击外部不关闭

- **现象**：Ant Design / Element Plus / Arco Design 的 `Select`、`DatePicker`、`Tooltip` 在 Shadow DOM 内渲染时位置严重偏移、被父容器裁剪，或点击空白处无法关闭；富文本编辑器（如 TinyMCE）或地图 SDK 交互异常。
- **根因**：第三方库常通过 `document.body.appendChild` 挂载浮层（被 Wujie 劫持至 Shadow Root 内），但在计算坐标或绑定全局关闭事件时依赖外层 `window`/`document` 冒泡，而 Shadow DOM 边界会重定向 `event.target`。
- **解决方案**：
  1. **引入官方兼容插件**：使用 `@wu-jie/polyfill` 或在主应用配置 `plugins`（如 `patchElementHook`、`jsBeforeLoaders`），修正 `document.body` 几何属性读取及事件代理行为。
  2. **规范浮层挂载节点**：在子应用 UI 组件库全局配置中（如 AntD 的 `ConfigProvider`），将 `getPopupContainer` 统一配置为挂载在触发元素的父节点或子应用根容器内，避免堆叠到 `body` 层级引发定位偏差。

### 坑点 2：保活模式（`alive: true`）下，从主菜单切换子应用二级路由不生效

- **现象**：子应用 A 开启 `alive: true`，先进入 `/app-a/list`，切换到子应用 B 后再点击主菜单进入 `/app-a/create`，页面仍停留在 `/app-a/list`。
- **根因**：保活模式下子应用实例已在后台驻留，再次渲染 `<WujieVue name="app-a" url="..." />` 时不会重新加载 `url`，仅恢复显示已有 WebComponent。
- **解决方案**：主应用在路由守卫或菜单点击时通过 `bus.$emit` 下发目标路径，子应用监听事件并调用自身路由跳转：
  ```javascript
  // 子应用 main.js
  if (window.__POWERED_BY_WUJIE__) {
    window.$wujie?.bus.$on("sub-app-route-change", (path) => {
      router.push(path);
    });
  }
  ```
