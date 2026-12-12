# Vue

## 说说你对vue的理解?

Vue 是一套用于构建用户界面的**渐进式 JavaScript 框架**。它的核心库只关注视图层，不仅易于上手，还便于与第三方库或既有项目整合。

**核心特性：**

- **数据驱动（MVVM）**：通过响应式系统实现数据与视图的自动同步，开发者只需关注数据状态，无需手动操作 DOM。
- **组件化开发**：将页面拆分为独立、可复用的组件，每个组件包含自己的 HTML、CSS 和 JS 逻辑，提高代码复用率和可维护性。
- **声明式渲染**：基于标准 HTML 拓展了模板语法，使得视图结构更直观。
- **渐进式**：可以根据项目需求逐步引入路由（Vue Router）、状态管理（Vuex / Pinia）、构建工具（Vite / Vue CLI）等生态。

---

## 说说你对双向绑定的理解?

双向绑定（Two-way Data Binding）是指**数据模型（Model）**和**视图（View）**之间的双向同步：

1. **Model -> View**：数据变化时，视图自动更新。
2. **View -> Model**：用户在视图中进行交互（如输入框输入）时，数据模型自动更新。

**实现原理（以 Vue 2 为例）：**

- **数据劫持**：通过 `Object.defineProperty()` 劫持对象属性的 `getter` 和 `setter`（Vue 3 改用 `Proxy`）。
- **发布-订阅模式**：在 `getter` 中收集依赖（将 Watcher 添加到 Dep 中）；在 `setter` 中触发通知（Dep 通知所有 Watcher 更新视图）。
- **模板编译**：`v-model` 本质上是语法糖，例如在 `<input>` 上等价于 `:value="msg"` 加上 `@input="msg = $event.target.value"`。

---

## 说说你对SPA（单页应用）的理解?

SPA（Single Page Application，单页应用）是指整个 Web 应用只有一个主 HTML 页面，所有页面的切换都通过 JavaScript 动态替换 DOM 内容来完成，而不需要重新向服务器请求整个 HTML 页面。

- **优点**：
  - 页面切换流畅，无白屏闪烁，用户体验接近原生应用。
  - 前后端分离清晰，前端负责界面渲染，后端专注提供 API 接口。
  - 公共资源（JS/CSS）只需加载一次，减轻了服务器压力。
- **缺点**：
  - **首屏加载慢**：初次访问需要加载较大的 JS/CSS 资源包。
  - **SEO 不友好**：页面内容由 JS 动态生成，传统搜索引擎爬虫难以抓取（可通过 SSR 或预渲染解决）。
  - 前进、后退等导航管理需要依赖前端路由（Hash 或 History 模式）。

---

## Vue中的v-show和v-if怎么理解？

两者都用于控制元素的显示与隐藏，但底层机制不同：

- **`v-if`**：真正的条件渲染。条件为 `false` 时，元素及其子组件不会被渲染到 DOM 中（直接销毁和重建），会触发组件的完整生命周期。
- **`v-show`**：基于 CSS 的切换。无论初始条件是什么，元素始终会被渲染并保留在 DOM 中，只是简单地切换元素的 `display: none` 属性。

**使用场景**：

- 频繁切换显示状态（如 Tab 切换、下拉菜单）使用 `v-show`，切换开销小。
- 运行时条件很少改变，或初始不需要渲染（如权限控制、复杂弹窗）使用 `v-if`，初始渲染开销小。

---

## Vue实例挂载的过程中发生了什么?

从 `new Vue()`（或 `createApp().mount()`）到页面渲染完成，主要经历以下步骤：

1. **初始化阶段（`init`）**：合并配置项（`options`），初始化生命周期、事件中心、渲染函数，调用 `beforeCreate` 钩子。
2. **数据响应式处理**：初始化 `inject`、`props`、`methods`、`data`、`computed`、`watch`，对数据进行响应式劫持，调用 `created` 钩子。
3. **模板编译**：如果没有提供 `render` 函数，则将 `template`（或 `el` 的 `outerHTML`）编译成 AST 抽象语法树，再优化并生成 `render` 函数。
4. **挂载阶段（`$mount`）**：调用 `beforeMount` 钩子；创建渲染 `Watcher`，执行 `render` 函数生成虚拟 DOM（VNode）。
5. **生成真实 DOM**：通过 `patch`（内部调用 `diff` 算法）将 VNode 转化为真实 DOM 并插入到页面指定容器中，最后调用 `mounted` 钩子。

---

## 说说你对Vue生命周期的理解?

Vue 实例从创建、挂载、更新到销毁的整个过程称为生命周期，Vue 在关键节点提供了钩子函数供开发者插入自定义逻辑。

**Vue 2 / Vue 3 生命周期对照：**

1. **创建阶段**：`beforeCreate`（实例初始化，数据未观测） -> `created`（数据观测完成，可发异步请求，但无 DOM）。_(Vue 3 `setup` 替代了这两个阶段)_
2. **挂载阶段**：`beforeMount`（模板编译完成，未挂载） -> `mounted`（DOM 已挂载，可操作 DOM、初始化第三方插件）。_(Vue 3: `onBeforeMount` / `onMounted`)_
3. **更新阶段**：`beforeUpdate`（数据已变，DOM 未更新） -> `updated`（DOM 已同步更新）。_(Vue 3: `onBeforeUpdate` / `onUpdated`)_
4. **销毁/卸载阶段**：`beforeDestroy` / `onBeforeUnmount`（清理定时器、解绑事件） -> `destroyed` / `onUnmounted`（实例完全销毁）。
5. **特殊钩子**：`keep-alive` 专属的 `activated` / `deactivated`，以及错误捕获 `errorCaptured`。

---

## 为什么Vue中的v-if和v-for不建议一起用?

核心原因是**优先级冲突**和**性能浪费**：

- **在 Vue 2 中**：`v-for` 的优先级**高于** `v-if`。这意味着每次渲染都会先遍历整个列表，再对每一项进行 `v-if` 判断。即使只需要渲染极少数元素，也会遍历整个数组，造成严重的性能浪费。
- **在 Vue 3 中**：`v-if` 的优先级**高于** `v-for`。这会导致 `v-if` 无法访问到 `v-for` 作用域中定义的变量，直接报错。

**正确做法**：

- 如果是为了过滤列表项：使用 `computed` 计算属性先过滤出需要的数据，再进行 `v-for` 遍历。
- 如果是为了控制整个列表的显示：将 `v-if` 移到外层的容器元素（或 `<template>` 标签）上。

---

## SPA（单页应用）首屏加载速度慢怎么解决？?

可以从**资源体积、网络传输、渲染机制**三个维度优化：

1. **代码分割与路由懒加载**：使用 `() => import('./views/Home.vue')` 按需加载路由组件，减小首屏 JS 体积。
2. **资源压缩与 Gzip/Brotli**：打包时压缩 JS/CSS/图片，并在 Nginx 开启 Gzip 或 Brotli 压缩。
3. **第三方库按需引入与 CDN 加速**：如 Element UI / Lodash 按需引入；将体积较大的公共库通过 CDN 引入并配置 `externals`。
4. **图片与静态资源优化**：使用 WebP 格式、图片懒加载、小图标转为雪碧图或 SVG / Base64。
5. **服务端渲染（SSR）或预渲染**：使用 Nuxt.js 进行 SSR，或对静态页面使用预渲染插件，直接返回 HTML。
6. **骨架屏与 Loading 优化**：首屏加载前展示骨架屏，提升用户的视觉体验。

---

## 为什么data属性是一个函数而不是一个对象？

组件是用来**复用**的。如果 `data` 是一个普通对象，那么在 JavaScript 中对象是引用类型，所有复用该组件的实例都会**共享同一个 `data` 对象**。当一个组件实例修改了数据时，其他所有实例的数据都会被污染。

将 `data` 定义为一个函数，每次创建组件实例时都会调用该函数，**返回一个全新的对象副本**，从而保证每个组件实例都有自己独立的数据作用域，互不干扰。_(注：根实例 `new Vue` 可以是对象，因为根实例是单例的)_

---

## Vue中给对象添加新属性界面不刷新?

这是 **Vue 2** 中的常见问题。

- **原因**：Vue 2 使用 `Object.defineProperty()` 在初始化时对对象已有的属性进行递归劫持。对于后续动态新增的属性（如 `this.obj.newKey = 'val'`）或删除的属性，`Object.defineProperty` 无法监听到，因此不会触发视图更新。
- **解决方案**：
  1. 使用 `Vue.set(target, key, value)` 或 `this.$set(this.obj, 'newKey', 'val')`。
  2. 使用 `Object.assign()` 创建一个新对象并重新赋值：`this.obj = Object.assign({}, this.obj, { newKey: 'val' })`。
  3. 迫不得已时调用 `this.$forceUpdate()` 强制刷新视图。
- _(注：Vue 3 使用了 `Proxy`，原生支持监听对象属性的新增和删除，不再存在此问题。)_

---

## Vue中组件和插件有什么区别

- **组件（Component）**：
  - **定位**：构成应用 UI 界面的独立单元（封装了视图、样式和业务逻辑，如按钮、弹窗、表单）。
  - **注册方式**：通过 `Vue.component()` 全局注册，或在组件内通过 `components` 局部注册。
- **插件（Plugin）**：
  - **定位**：用来增强 Vue 全局功能或提供全局能力的工具集合（如 Vue Router、Vuex/Pinia、Element UI、Axios 封装）。
  - **注册方式**：必须暴露一个 `install` 方法，通过 `Vue.use(MyPlugin)`（Vue 3 为 `app.use()`）进行安装。插件内部可以注册全局组件、全局指令、混入（Mixin）或在原型上挂载方法。

---

## Vue组件间通信方式都有哪些?

1. **父子组件通信**：
   - `props` / `$emit`（最常用，父传子用 props，子传父用事件）。
   - `v-model` / `.sync`（Vue 2）双向绑定。
   - `$refs`（父组件直接访问子组件实例）。
   - `$parent` / `$children`（Vue 3 已移除 `$children`）。
2. **隔代/跨级组件通信**：
   - `provide` / `inject`（祖先组件提供数据，任意后代组件注入）。
   - `$attrs` / `$listeners`（Vue 3 中 `$listeners` 已合并到 `$attrs` 中），用于透传属性和事件。
3. **兄弟/任意组件通信**：
   - **状态管理库**：Vuex 或 Pinia（适合中大型项目）。
   - **事件总线（EventBus）**：Vue 2 中使用 `new Vue()`，Vue 3 中通常使用第三方库如 `mitt`。

---

## 说说你对nexttick的理解?

`nextTick` 的作用是：**在下次 DOM 更新循环结束之后执行延迟回调**。在修改数据之后立即使用这个方法，可以获取更新后的 DOM。

- **为什么需要它？** Vue 的 DOM 更新是**异步**的。当数据变化时，Vue 不会立即更新 DOM，而是将变更推入一个异步队列，在同一个事件循环（Tick）中对重复的数据变更进行去重合并，最后统一更新 DOM，以提升性能。
- **使用场景**：在修改响应式数据后，需要立刻获取新 DOM 的宽高、位置，或者对新渲染的 DOM 进行操作（如输入框自动聚焦 `focus()`、初始化图表）时，必须把逻辑放在 `nextTick` 的回调中。

---

## 说说你对vue的mixin的理解，有什么应用场景？

**Mixin（混入）** 是一种分发 Vue 组件中可复用功能的机制。一个 mixin 对象可以包含任意组件选项（如 `data`、`methods`、`created` 等），当组件使用 mixin 时，所有选项将被“混合”进入该组件本身的选项。

- **合并策略**：
  - `data`、`methods`、`components` 等发生冲突时，以**组件自身**的为准。
  - 生命周期钩子函数会合并为数组，**Mixin 的钩子先执行**，组件的钩子后执行。
- **应用场景**：提取多个组件共用的逻辑（如分页逻辑、权限校验、弹窗控制、埋点上报）。
- **缺点**：容易造成命名冲突、数据来源不清晰（隐式依赖）。在 Vue 3 中，官方推荐使用 **Composition API（组合式函数 Hooks）** 来替代 Mixin。

---

## 说说你对slot的理解？slot使用场景有哪些？

**Slot（插槽）** 是 Vue 实现内容分发的机制，允许父组件向子组件的指定位置插入 HTML 结构或其他组件，极大地增强了组件的灵活性和扩展性。

**分类：**

1. **默认插槽**：最基础的插槽，子组件用 `<slot></slot>` 占位。
2. **具名插槽**：通过 `name` 属性区分多个插槽位置，父组件用 `v-slot:name`（简写 `#name`）分发内容。
3. **作用域插槽**：子组件可以通过 `<slot :data="item">` 将内部数据传递给父组件，让父组件决定如何渲染这部分数据。

**使用场景**：布局组件（如 Header/Main/Footer）、通用弹窗（自定义标题和底部按钮）、表格组件（自定义列单元格渲染）。

---

## Vue.observable你有了解过吗？说说看

`Vue.observable(object)` 是 Vue 2.6 新增的 API，用于让一个普通对象变成**响应式对象**。Vue 内部会用它来处理 `data` 函数返回的对象。

- **应用场景**：在小型项目中，如果觉得引入 Vuex 太重，可以用 `Vue.observable` 配合 `mutations` 方法实现一个轻量级的**跨组件全局状态管理**。
- _(注：在 Vue 3 中，该功能已被更强大的 `reactive()` API 取代。)_

---

## 你知道vue中key的原理吗？说说你对它的理解？

`key` 是 Vue 虚拟 DOM（VNode）的**唯一标识**，主要用于优化 Diff 算法的比对效率。

- **原理**：在 `patch` 过程中，Vue 会通过 `sameVnode(a, b)` 判断两个节点是否为同一个节点，其中最核心的条件就是 `a.key === b.key`。
  - 如果不加 `key`（或用 `index` 做 `key`），Vue 会采用“就地复用”策略，可能导致列表在增删、排序时出现状态错乱（例如输入框内容错位）以及不必要的 DOM 重建。
  - 加上唯一稳定的 `key`（如数据 `id`）后，Vue 能够精准识别节点的移动、新增和删除，最大程度地复用已有 DOM 节点，提升渲染性能并保证组件状态正确。

---

## 怎么缓存当前的组件？缓存后怎么更新？说说你对keep-alive的理解是什么？

- **如何缓存**：使用 Vue 内置的抽象组件 `<keep-alive>` 包裹动态组件或 `<router-view>`。它不会渲染成真实 DOM，而是将失活的组件实例缓存在内存中，避免重复创建和销毁，保留组件状态（如表单输入、滚动位置）。
- **常用属性**：`include`（匹配才缓存）、`exclude`（匹配不缓存）、`max`（最大缓存实例数，采用 **LRU 最近最少使用算法**淘汰旧缓存）。
- **缓存后如何更新**：被缓存的组件再次进入时不会触发 `created` 和 `mounted`，而是触发专属的生命周期钩子 **`activated`**（激活时）和 **`deactivated`**（失活时）。因此，需要更新数据时，应将请求或刷新逻辑放在 `activated` 钩子中（或监听路由变化）。

---

## Vue常用的修饰符有哪些？有什么应用场景？

1. **表单修饰符（`v-model`）**：
   - `.lazy`：在 `change` 事件（失焦/回车）而非 `input` 事件时同步数据。
   - `.trim`：自动过滤用户输入的首尾空格。
   - `.number`：自动将输入值转为数值类型。
2. **事件修饰符（`v-on` / `@`）**：
   - `.stop`：阻止事件冒泡（`event.stopPropagation()`）。
   - `.prevent`：阻止默认行为（如表单提交刷新页面 `event.preventDefault()`）。
   - `.once`：事件只触发一次（如防重复提交）。
   - `.self`：仅当事件在元素本身触发时才执行（如点击弹窗遮罩层关闭）。
   - `.capture`：使用事件捕获模式。
3. **按键/鼠标修饰符**：`.enter`、`.esc`、`.ctrl`、`.left` 等，用于快捷键交互。

---

## 你有写过自定义指令吗？自定义指令的应用场景有哪些？

自定义指令（Custom Directives）用于对**普通 DOM 元素进行底层操作**。通过 `Vue.directive()` 全局注册或在组件内 `directives` 局部注册，主要钩子包括 `bind`/`beforeMount`、`inserted`/`mounted`、`update`/`updated`、`unbind`/`unmounted`。

**常见应用场景**：

- **`v-permission`**：按钮级权限控制，无权限时直接移除 DOM 元素。
- **`v-debounce` / `v-throttle`**：输入框防抖、按钮防连点节流。
- **`v-lazy`**：图片懒加载（结合 `IntersectionObserver`）。
- **`v-copy`**：一键复制文本到剪贴板。
- **`v-focus`**：元素插入 DOM 后自动获取焦点。
- **`v-click-outside`**：点击元素外部区域关闭下拉框或弹窗。

---

## Vue中的过滤器了解吗？过滤器的应用场景有哪些？

**过滤器（Filter）** 是 Vue 2 中用于进行**常见文本格式化**的功能，可以用在双花括号插值 `{{ message | capitalize }}` 和 `v-bind` 表达式中，支持串联使用且不会修改原始数据。

- **应用场景**：日期时间格式化（如时间戳转 `YYYY-MM-DD`）、货币千分位格式化（如 `10000` -> `￥10,000.00`）、文本截断、状态码转中文文案等。
- **注意**：**Vue 3 已经正式移除了过滤器**，官方推荐使用**计算属性（computed）**或**普通方法（methods）**来替代，因为它们更符合原生 JavaScript 语义且对 TypeScript 更友好。

---

## 什么是虚拟DOM？如何实现一个虚拟DOM？说说你的思路

**什么是虚拟 DOM（Virtual DOM）？**
虚拟 DOM 本质上是**用 JavaScript 对象来描述真实 DOM 结构**的轻量级树形结构（在 Vue 中称为 VNode），包含标签名（`tag`）、属性（`props/data`）、子节点（`children`）等信息。

**为什么需要它？**
直接频繁操作真实 DOM 性能开销大（容易引发重排重绘）；虚拟 DOM 允许我们先在 JS 层面进行 Diff 比对，计算出最小变更集合后再一次性更新真实 DOM，同时它也为跨平台渲染（SSR、Weex、小程序）提供了抽象层。

**实现思路：**

1. **定义 VNode 结构**：编写 `h(tag, props, children)` 函数，返回描述节点的 JS 对象。
2. **渲染真实 DOM（`mount`）**：递归遍历 VNode，调用 `document.createElement` 创建节点，设置属性和事件，挂载到容器上。
3. **对比更新（`patch` / `diff`）**：当数据变化生成新 VNode 时，对比新旧 VNode 树，找出差异并精准更新对应的真实 DOM。

---

## 了解过vue中的diff算法吗？说说看

Diff 算法用于比较新旧两棵虚拟 DOM 树，以最小代价更新真实 DOM。Vue 的 Diff 算法遵循**同层比较**原则（不跨层级比较，时间复杂度从 $O(n^3)$ 降至 $O(n)$）。

- **Vue 2（双端比较算法）**：
  在比较新旧子节点数组时，分别设置**新前、新后、旧前、旧后**四个指针，按顺序进行 4 种快捷比对（旧前-新前、旧后-新后、旧前-新后、旧后-新前）。如果都未命中，则通过 `key` 的映射表查找可复用节点，最后处理剩余的新增或删除节点。
- **Vue 3（快速 Diff 算法）**：
  1. 先进行**头部同步**和**尾部同步**，快速处理相同的前缀和后缀节点。
  2. 处理单纯的新增或删除情况。
  3. 对于中间乱序部分，建立新节点的 `key -> index` 映射表，结合**最长递增子序列（LIS）**算法，找出不需要移动的最长稳定节点序列，从而将 DOM 移动次数降到最低。

---

## Vue项目中有封装过axios吗？怎么封装的？

在项目中封装 Axios 主要是为了**统一配置、集中处理鉴权与错误、简化业务调用**。

**封装步骤：**

1. **创建实例**：使用 `axios.create()` 创建实例，统一配置 `baseURL`（区分开发/生产环境变量）和 `timeout` 超时时间。
2. **请求拦截器（`interceptors.request`）**：
   - 统一在 Header 中携带认证信息（如 `Authorization: Bearer ${token}`）。
   - 处理 Loading 状态开启或防止重复请求（结合 `CancelToken` / `AbortController`）。
3. **响应拦截器（`interceptors.response`）**：
   - 统一解包数据（如直接返回 `res.data`）。
   - 根据业务状态码或 HTTP 状态码统一处理错误（如 `401` Token 过期跳转登录页或无感刷新 Token，`403` 无权限提示，`500` 服务器异常提示）。
4. **模块化管理 API**：按业务模块拆分接口文件（如 `api/user.js`、`api/order.js`），导出语义化的请求函数供组件调用。

---

## 你了解Axios的原理吗？有看过它的源码吗？

Axios 是一个基于 Promise 的 HTTP 库，同时支持浏览器和 Node.js 环境。

**核心源码架构与原理：**

1. **适配器模式（Adapter）**：Axios 根据运行环境自动选择底层发请求的工具——浏览器端使用 `XMLHttpRequest`（或 `fetch`），Node.js 端使用内置的 `http` 模块。
2. **拦截器链（Promise 链式调用）**：Axios 将请求拦截器、实际请求方法（`dispatchRequest`）和响应拦截器组装成一个数组 `chain`：
   - 请求拦截器通过 `unshift` 插入到 `dispatchRequest` 之前（**后添加的先执行**）。
   - 响应拦截器通过 `push` 添加到 `dispatchRequest` 之后（**先添加的先执行**）。
   - 然后通过 `Promise.resolve(config)` 循环 `.then()` 串联执行。
3. **取消请求原理**：早期通过 `CancelToken`（内部利用一个未决的 Promise，触发 `cancel` 时 resolve 它，进而调用 `xhr.abort()`）；新版已全面支持标准的 `AbortController`。

---

## SSR解决了什么问题？有做过SSR吗？你是怎么做的？

**SSR（Server-Side Rendering，服务端渲染）**是指在服务器端将 Vue 组件直接渲染成 HTML 字符串发送给浏览器，浏览器再进行“注水（Hydration）”激活交互。

- **解决的问题**：
  1. **SEO 优化**：搜索引擎爬虫可以直接抓取到完整的 HTML 内容。
  2. **更快的首屏内容到达时间（FCP）**：用户无需等待所有 JS 下载执行完毕即可看到页面内容。
- **如何实现**：
  - 生产环境中最主流的做法是使用 **Nuxt.js** 框架（开箱即用的路由、异步数据获取 `useAsyncData`、服务端中间件和构建部署方案）。
  - 底层也可以基于 `vue/server-renderer`（`renderToString`）配合 Node.js（Express/Koa）和 Vite/Webpack 双端打包（分别打包 Client Bundle 和 Server Bundle）手动搭建。

---

## 说下你的Vue项目的目录结构，如果是大型项目你该怎么划分结构和划分组件呢？

**常规目录结构：**

- `src/api`：接口请求模块
- `src/assets`：静态资源（图片、字体、全局样式）
- `src/components`：全局公共组件
- `src/views`（或 `pages`）：页面级组件
- `src/router`：路由配置
- `src/store`：状态管理（Pinia/Vuex）
- `src/utils`：工具函数
- `src/hooks`（或 `composables`）：组合式函数

**大型项目架构与组件划分思路：**

1. **按业务域/模块划分（Feature-based）**：当页面和模块极多时，可将 `api`、`components`、`store`、`views` 按业务领域聚合（如 `src/modules/order/`），或采用 **Monorepo**（pnpm workspace + Turborepo）拆分为多个独立子包（如 `packages/ui`、`packages/utils`、`apps/admin`）。
2. **组件分层设计**：
   - **基础 UI 组件**：无业务逻辑、高复用（如按钮、弹窗、表单）。
   - **业务通用组件**：包含特定业务交互（如选人组件、商品卡片）。
   - **页面级容器组件**：负责数据获取、状态编排和布局，将数据传递给子组件展示。

---

## Vue要做权限管理该怎么做？控制到按钮级别的权限怎么做？

完整的权限管理通常分为四个层面：

1. **接口权限**：通过 Axios 拦截器携带 Token，后端校验权限；返回 `401`/`403` 时前端统一拦截跳转或提示。
2. **路由权限**：将路由分为“静态路由（登录页、404）”和“动态路由”。用户登录后获取权限列表，在路由全局前置守卫 `router.beforeEach` 中过滤出有权限的路由，通过 `router.addRoute()` 动态挂载。
3. **菜单权限**：根据动态路由表或后端返回的菜单树动态渲染侧边栏。
4. **按钮级别权限**：
   - **自定义指令（推荐）**：编写 `v-permission="'user:delete'"` 指令，在 `mounted` 钩子中检查当前用户的权限集合是否包含该标识，若不包含则直接 `el.parentNode?.removeChild(el)` 移除 DOM。
   - **封装鉴权组件或辅助函数**：如 `v-if="hasPermission('user:delete')"`。

---

## 跨域是什么？Vue项目中你是如何解决跨域的呢？

**跨域**是由浏览器的**同源策略（Same-Origin Policy）**引起的限制：当请求的**协议、域名、端口**三者中有任意一个不同时，浏览器会拦截响应结果（注意：请求通常已发到服务器，是浏览器拦截了响应）。

**Vue 项目中的常见解决方案：**

1. **开发环境（DevServer Proxy）**：在 `vite.config.js` 或 `vue.config.js` 中配置 `server.proxy`，将前端请求代理转发到目标后端服务器（服务器之间不存在同源策略）。
2. **生产环境（Nginx 反向代理）**：通过 Nginx 配置 `location /api/ { proxy_pass http://backend-server; }`，使前端页面和接口同源。
3. **后端配置 CORS（跨域资源共享）**：后端在响应头中设置 `Access-Control-Allow-Origin`、`Access-Control-Allow-Methods` 等字段，这是最标准的跨域解决方案。

---

## Vue项目如何部署？有遇到布署服务器后刷新404问题吗？

- **部署流程**：执行 `npm run build` 生成静态资源目录 `dist`，将 `dist` 上传至服务器（或通过 CI/CD 自动构建部署），使用 Nginx、Apache 或 OSS + CDN 托管静态文件。
- **刷新 404 问题的原因**：
  当 Vue Router 使用 **`history` 模式**时，URL 看起来像正常的路径（如 `/user/profile`）。刷新页面时，浏览器会直接向服务器请求 `/user/profile` 这个物理文件，而单页应用只有一个 `index.html`，服务器找不到对应文件就会返回 404。
- **解决方法（Nginx 配置）**：
  在 Nginx 的 `location /` 中配置 `try_files`，将所有未匹配到静态文件的请求都重定向回 `index.html`，交由前端路由接管：
  ```nginx
  location / {
    root /var/www/dist;
    index index.html;
    try_files $uri $uri/ /index.html;
  }
  ```

---

## 你是怎么处理vue项目中的错误的？

为了保证应用健壮性和线上问题可追溯，通常建立多层级错误捕获机制：

1. **接口请求错误**：在 Axios 响应拦截器中统一捕获网络错误和业务异常，给出友好提示。
2. **Vue 内部错误**：配置全局处理器 `app.config.errorHandler`（Vue 2 为 `Vue.config.errorHandler`），捕获组件渲染、生命周期和事件处理中的未捕获异常；局部组件可使用 `errorCaptured` 钩子实现错误边界（Error Boundary）降级展示。
3. **全局 JS 与异步错误**：监听 `window.onerror` 捕获同步运行时错误和资源加载错误；监听 `window.addEventListener('unhandledrejection', ...)` 捕获未处理的 Promise 拒绝。
4. **监控与上报**：接入 Sentry 等监控平台，结合 SourceMap 还原压缩后的堆栈信息，及时定位线上 Bug。

---

## Vue3有了解过吗？能说说跟Vue2的区别吗？

Vue 3 是对 Vue 2 的全面重写，主要区别如下：

1. **响应式原理**：Vue 2 使用 `Object.defineProperty`；Vue 3 改用 ES6 的 `Proxy`，完美支持数组索引、长度变化及对象属性的新增/删除。
2. **API 风格**：Vue 3 新增 **Composition API（组合式 API）** 和 `<script setup>` 语法糖，解决 Vue 2 Options API 在大型组件中逻辑分散、难以复用的问题。
3. **性能优化**：引入编译时优化（静态提升、PatchFlag 靶向更新、事件缓存）和快速 Diff 算法，体积更小、渲染更快。
4. **Tree-shaking 支持**：全局 API 改为按需导入，未使用的内置组件和 API 不会被打包。
5. **新特性**：支持多根节点（Fragment）、`Teleport`（传送门）、`Suspense`（异步组件协调）。
6. **TypeScript 支持**：Vue 3 源码完全采用 TypeScript 重写，类型推导能力大幅提升。
7. **生命周期变化**：`beforeDestroy` / `destroyed` 更名为 `beforeUnmount` / `unmounted`。

---

## Vue3.0的设计目标是什么？做了哪些优化?

**设计目标**：**更小（Smaller）、更快（Faster）、更友好（More Maintainable & TypeScript-friendly）、更易扩展（More Flexible）**。

**核心优化：**

- **源码架构**：采用 Monorepo 管理，将响应式系统（`@vue/reactivity`）、运行时、编译器解耦，可独立使用。
- **体积优化**：全面支持 Tree-shaking，剔除冷门功能（如 `filter`、`$on/$off`）。
- **性能飞跃**：重写虚拟 DOM、引入编译时静态标记（PatchFlag）与静态提升、Proxy 懒代理。
- **开发体验**：推出 Composition API 提升逻辑复用能力，原生支持 TypeScript。

---

## Vue3.0 性能提升主要是通过哪几方面体现的？

1. **编译阶段优化（核心亮点）**：
   - **PatchFlag（静态标记）**：编译模板时为动态节点打上标记（如文本动态、class 动态），Diff 时只比对带有标记的动态部分，跳过静态内容。
   - **静态提升（HoistStatic）**：将纯静态节点提升到 `render` 函数外部，只创建一次，后续更新直接复用。
   - **事件侦听器缓存（CacheHandler）**：缓存内联事件函数，避免每次重新渲染都创建新函数。
   - **SSR 优化**：静态内容直接作为纯字符串推送，不生成 VNode。
2. **响应式系统优化**：`Proxy` 采用**懒代理**，只有在访问到嵌套对象时才会递归代理，大幅缩短组件初始化时间。
3. **Diff 算法优化**：引入最长递增子序列（LIS），减少 DOM 移动操作。
4. **源码体积减小**：Tree-shaking 减少打包体积，加快加载和解析速度。

---

## Vue3.0里为什么要用 Proxy API 替代 defineProperty API ？

1. **监听能力更全面**：`Object.defineProperty` 只能劫持对象已有属性的读写，无法监听属性的新增/删除，也无法直接监听数组下标和 `length` 的变化（Vue 2 不得不重写 7 个数组方法并提供 `$set`/`$delete`）。而 `Proxy` 代理的是**整个对象**，提供多达 13 种拦截操作，天然支持对象增删改查和数组的所有操作。
2. **初始化性能更好**：`Object.defineProperty` 在初始化时必须一次性递归遍历对象的所有层级；`Proxy` 只需代理最外层对象，只有当访问到深层对象时才按需进行递归代理（懒代理），显著提升了大对象的初始化性能。

---

## Vue3.0 所采用的 Composition Api 与 Vue2.x 使用的 Options Api 有什么不同？

- **Options API（选项式 API）**：
  - 按照代码类型（`data`、`methods`、`computed`、`watch`）来组织代码。
  - **缺点**：当组件变得复杂时，同一个业务功能的代码会被拆散到各个选项中（“反复横跳”），阅读和维护困难；逻辑复用依赖 Mixin，容易产生命名冲突和来源不明的问题。
- **Composition API（组合式 API）**：
  - 按照**业务逻辑功能**来组织代码，将同一功能的状态、计算属性、方法和生命周期聚合在一起。
  - **优点**：代码高内聚、可读性强；可以轻松抽离为独立的组合式函数（Composables / Hooks）进行复用，无命名冲突；对 TypeScript 的类型推导极其友好。

---

## 说说Vue 3.0中Treeshaking特性？举例说明一下？

**Tree-shaking（摇树优化）** 是指打包工具（如 Vite/Rollup/Webpack）基于 ES Module 的静态结构分析，在打包时自动剔除未被引用的“死代码（Dead Code）”，从而减小最终产物体积。

- **Vue 2 的局限**：许多 API 直接挂载在 `Vue` 构造函数上（如 `Vue.nextTick`、`Vue.set`），打包工具无法静态分析哪些方法没用到，只能将整个 Vue 打包进去。
- **Vue 3 的改进**：将所有全局 API 和内置组件改为具名导出。
  - **举例**：如果你在项目中只用到了 `ref` 和 `computed`，而没有用到 `nextTick`、`<Transition>` 或 `<KeepAlive>`，那么在最终打包时，这些未使用的模块代码会被直接移除，不会增加包体积。

---

## 用Vue3.0 写过组件吗？如果想实现一个 Modal你会怎么设计？

设计一个高可用的 Vue 3 `Modal`（弹窗）组件，我会从以下几个方面考虑：

1. **DOM 层级挂载（`Teleport`）**：使用 `<Teleport to="body">` 将弹窗渲染到 `body` 下，避免受父组件 `overflow: hidden` 或 `z-index` 层叠上下文的影响。
2. **Props 与双向绑定**：支持 `v-model:visible` 控制显隐，提供 `title`、`width`、`maskClosable`（点击遮罩关闭）、`escClosable` 等配置项。
3. **插槽（Slots）设计**：提供默认插槽（主体内容）、具名插槽 `#header`（自定义标题）和 `#footer`（自定义底部按钮）。
4. **动画与体验**：使用 `<Transition>` 添加淡入淡出和缩放过渡动画；弹窗打开时锁定 `body` 滚动，支持按 `ESC` 键关闭，并做好无障碍访问（ARIA 属性）。
5. **支持命令式调用**：除了模板声明式使用，还可以封装一个 `Modal.confirm()` 函数，利用 `createVNode` + `render` 动态挂载弹窗实例，方便在 JS 逻辑中直接调用。

---

## 当新入职一家公司时，如何快速搭建开发环境并让应用跑起来

1. **获取权限与文档**：第一时间确认代码仓库（Git）、内网文档（Wiki）、VPN、私有 npm 源及测试环境账号权限。
2. **阅读项目核心文件**：拉取代码后，先看 `README.md`、`package.json`（了解 Node 版本、脚本命令、核心依赖）、`.nvmrc`（切换匹配的 Node 版本）以及 `.env.*` 环境变量配置。
3. **安装依赖与启动**：配置好公司的私有 npm 镜像源（如 Verdaccio/Nexus），使用项目指定的包管理器（`pnpm`/`yarn`/`npm`）安装依赖，执行启动命令。
4. **排查与联调**：若启动报错，优先核对 Node 版本、环境变量和代理（Proxy）配置；遇到缺少本地配置或 Mock 数据问题，及时向团队 Mentor 或同事请教，并将踩坑记录补充到团队文档中。

---

## vue3.0 中为什么要使用 Proxy，它相比以前的实现方式有什么改进

_(注：本题与前文“Proxy 替代 defineProperty”高度相关，可从核心改进点总结)_

1. **彻底解决 Vue 2 响应式盲区**：无需再使用 `$set`/`$delete` 处理对象属性增删，也无需重写数组原型方法来监听数组索引和长度变更。
2. **支持更多数据结构**：除了普通对象和数组，Vue 3 基于 Proxy 还实现了对 `Map`、`Set`、`WeakMap`、`WeakSet` 等 ES6 集合类型的响应式支持。
3. **懒代理机制提升性能**：避免了初始化时全量深度递归遍历对象，内存占用更低，启动速度更快。
4. **代码更简洁**：拦截逻辑统一在 `Proxy` 的 `handler` 中，不需要为数组和对象编写两套截然不同的劫持代码。

---

## react 与 vue 数组中 key 的作用是什么

在 React 和 Vue 中，列表渲染时 `key` 的核心作用完全一致：**为虚拟 DOM 节点提供唯一身份标识，辅助 Diff 算法高效复用节点**。

- **精准复用**：Diff 对比新旧列表时，通过 `key` 快速判断哪些元素只是移动了位置、哪些是新增或删除的，避免销毁重建真实 DOM。
- **维护组件状态**：确保带有内部状态（如表单输入值、勾选状态、动画状态）的子组件在列表顺序变化时，状态能够跟随对应的数据项一起移动，而不会发生错位。

---

## vue 中 v-if 和 v-show 的区别是什么

_(同第 4 题核心要点总结)_

- **实现方式**：`v-if` 是条件性地**销毁和重建 DOM**；`v-show` 是通过切换 CSS 的 **`display: none`** 来控制显隐。
- **生命周期**：`v-if` 切换时会触发组件完整的创建/销毁生命周期；`v-show` 不会触发生命周期变化。
- **性能开销**：`v-if` 初始渲染开销小，但切换开销大；`v-show` 初始渲染开销大（无论真假都会渲染），但切换开销极小。
- **适用场景**：频繁切换用 `v-show`，条件很少改变或权限控制用 `v-if`。

---

## vue 中 computed 的原理是什么

`computed`（计算属性）的核心特点是**响应式依赖收集**和**结果缓存（Lazy 求值）**。

**实现原理：**

1. **惰性 Watcher / Effect**：Vue 会为每个计算属性创建一个特殊的 Watcher（Vue 2 中 `lazy: true`）或 `ReactiveEffect`（Vue 3）。初始化时并不会立即计算，而是将内部标志位 **`dirty` 设为 `true`**。
2. **首次读取**：当模板或代码读取计算属性时，发现 `dirty === true`，才会执行计算函数求出结果并缓存起来，同时收集它所依赖的响应式数据，并将 `dirty` 置为 `false`。
3. **缓存命中**：只要依赖的数据没有变化，再次读取时 `dirty` 为 `false`，直接返回缓存的结果，不重复计算。
4. **依赖更新**：当依赖的响应式数据发生变化时，并不会立刻重新计算，而是通过调度器将 `dirty` 重新置为 `true`，并通知依赖该计算属性的视图更新；等视图重新渲染读取它时，才重新计算新值。

---

## vue-loader 的实现原理是什么

`vue-loader` 是 Webpack 的一个 Loader，负责将 `.vue` 单文件组件（SFC）解析并转换为标准的 JavaScript 模块。

**核心流程：**

1. **解析（Parse）**：使用 `@vue/compiler-sfc` 将 `.vue` 文件拆分成 `<template>`、`<script>`、`<style>` 等不同的代码块（Block）。
2. **生成虚拟模块请求**：`vue-loader` 并不自己编译这些块，而是生成带有特定 query 参数的 `import` 语句（例如 `import render from "./App.vue?vue&type=template"`）。
3. **Pitcher 拦截与分发**：内置的 `pitcher-loader` 拦截这些带 query 的请求，根据 `type` 将它们分别路由给 Webpack 配置中对应的 Loader 处理（如 `<script>` 交给 `babel-loader`/`ts-loader`，`<style>` 交给 `sass-loader`/`css-loader`，`<template>` 编译为 `render` 函数）。
4. **组装导出**：最后将编译好的 `render` 函数、组件选项对象以及处理好的 `scoped` CSS 样式合并，导出为一个完整的 Vue 组件对象。

---

## 如何使用 react/vue 实现一个 message API

实现类似 `Message.success('操作成功')` 这样的**命令式全局提示 API**，核心思路是**动态创建虚拟 DOM 并挂载到页面容器上**：

1. **编写基础 UI 组件**：创建一个 `Message.vue`（或 `Message.tsx`），接收 `type`、`content`、`duration` 等属性，并包含过渡动画和自动关闭定时器。
2. **封装调用函数**：
   - 在调用 `Message.success(msg)` 时，动态创建一个 `div` 容器并插入到 `document.body`（或复用一个全局容器以支持多条消息堆叠）。
   - **Vue 3**：使用 `createVNode(MessageComponent, props)` 创建虚拟节点，再用 `render(vnode, container)` 挂载到容器上；关闭时调用 `render(null, container)` 卸载并移除 DOM。
   - **React 18**：使用 `createRoot(container).render(<MessageComponent {...props} />)` 挂载；关闭时调用 `root.unmount()` 并移除容器。
3. **队列管理**：维护一个实例数组，计算每条消息的 `top` 偏移量以防重叠，并在关闭时触发销毁回调清理内存。

---

## 如果使用 SSR，可以在 created/componentWillMount 中访问 localStorage 吗

**不可以，会直接报错（`ReferenceError: localStorage is not defined`）。**

- **原因**：在 SSR（服务端渲染）中，`created`（Vue）和 `componentWillMount`（React）生命周期钩子**既会在服务端执行，也会在客户端执行**。服务端运行在 Node.js 环境中，没有浏览器的 `window`、`document` 和 `localStorage` 对象。
- **正确做法**：
  - 将访问浏览器专属 API（如 `localStorage`、`window`）的逻辑放到只在客户端执行的钩子中，如 Vue 的 `mounted` / `onMounted` 或 React 的 `useEffect` / `componentDidMount`。
  - 或者在访问前显式判断运行环境：`if (typeof window !== 'undefined') { ... }`。

---

## 在 react/vue 中数组是否可以以在数组中的次序为 key

**视情况而定，但通常不推荐。**

- **可以使用的场景**：列表是**纯静态展示**的，永远不会发生增删、排序、过滤等改变元素顺序的操作。
- **绝对不能使用的场景**：列表存在**头部插入、中间删除、排序、过滤**等操作，且列表项包含内部状态（如输入框、复选框）或子组件。
  - **后果**：使用数组索引（`index`）作为 `key` 时，删除第一项会导致后面所有项的 `index` 前移。Diff 算法会认为 `key` 没变而错误地复用原有 DOM 和组件状态，导致输入框内容错位、勾选状态错乱，同时也会降低 Diff 性能。

---

## 如何设计一个UI组件库

设计一个企业级 UI 组件库需要从**架构、规范、工程化和文档**四个维度规划：

1. **架构与目录设计**：采用 **Monorepo**（如 pnpm workspace）管理组件包、工具包、主题包和文档站；组件设计遵循单一职责和组合原则。
2. **API 与样式规范**：
   - 统一 Props 命名、事件规范、插槽设计和 TypeScript 类型定义。
   - 样式采用 **BEM 命名规范**防止冲突，结合 **CSS Variables（CSS 变量）** 实现一键换肤和暗黑模式。
   - 兼顾**无障碍访问（a11y）**和**国际化（i18n）**。
3. **打包与按需加载**：使用 Rollup / Vite 打包输出 ESM（支持 Tree-shaking）、CJS 和 UMD 格式，并生成 `.d.ts` 类型声明文件。
4. **测试与文档**：编写单元测试（Vitest/Jest）保证核心组件质量；使用 VitePress / Storybook 搭建交互式文档站，提供在线预览和代码示例；配置自动化发包流程（CI/CD + Changesets）。

---

## vue3 中，如何监听数组的变化

1. **底层原理**：Vue 3 使用 `Proxy` 代理数组，能够原生拦截数组下标赋值（`arr[0] = 1`）、修改 `length` 以及 `push`/`pop`/`splice` 等所有变异方法，无需像 Vue 2 那样重写数组原型。
2. **业务开发中监听（`watch`）**：
   - 监听 `reactive` 数组：`watch(arr, (newVal) => { ... })`（默认开启深度监听，修改元素即可触发）。
   - 监听 `ref` 数组：如果只是替换整个数组，直接 `watch(arrRef, ...)`；如果要监听数组内部元素变化或增删，需要加上 `{ deep: true }`：`watch(arrRef, (newVal) => { ... }, { deep: true })`。
   - 监听数组长度变化：`watch(() => arr.length, (newLen) => { ... })`。

---

## Vue 中 nextTick 的实现原理是什么

`nextTick` 的本质是**利用 JavaScript 的事件循环机制（优先微任务，降级宏任务）**，将回调函数推入异步队列，确保在当前同步代码和 Vue 自身的异步 DOM 更新队列执行完毕后再执行。

- **Vue 2 实现**：内部维护一个 `callbacks` 队列和一个 `pending` 锁。为了兼容旧浏览器，采用了优雅降级的异步策略：`Promise.then`（微任务） -> `MutationObserver`（微任务） -> `setImmediate`（宏任务） -> `setTimeout(fn, 0)`（宏任务）。
- **Vue 3 实现**：不再兼容 IE，实现非常简洁，直接使用 **`Promise.resolve().then(fn)`**（纯微任务）来执行回调。

---

## 现代框架如 React、Vue 相比原生开发有什么优势

1. **数据驱动视图（声明式编程）**：开发者只需关注状态（State）的变更，框架自动完成 DOM 更新，彻底告别繁琐且易错的手动 DOM 操作（如 `document.getElementById`）。
2. **高度组件化**：将 UI、样式和逻辑封装为独立可复用的组件，大幅提升团队协作效率和大型项目的可维护性。
3. **性能优化保障**：通过虚拟 DOM、Diff 算法、批量异步更新和编译时优化，保证复杂交互下的渲染性能下限。
4. **完善的工程化与生态**：配套成熟的路由、状态管理、构建工具（Vite/Webpack）、TypeScript 支持以及丰富的 UI 组件库，极大缩短开发周期。

---

## React/Vue 中的 router 实现原理如何

前端路由的核心是在**不向服务器重新请求整个页面**的前提下，监听 URL 变化并动态渲染对应的视图组件。主要有两种模式：

1. **Hash 模式（`#/home`）**：
   - 原理：利用 URL 中的 `#`（hash 值）变化不会触发页面刷新的特性。
   - 监听方式：通过监听 `window.addEventListener('hashchange', ...)` 事件，匹配新的 hash 路径并更新路由视图。
   - 特点：兼容性极好，刷新不会 404，但 URL 不够美观。
2. **History 模式（`/home`）**：
   - 原理：利用 HTML5 的 History API——`history.pushState()` 和 `history.replaceState()`，可以在不刷新页面的情况下直接修改浏览器地址栏的 URL。
   - 监听方式：通过监听 `window.addEventListener('popstate', ...)` 响应浏览器的前进/后退操作；代码触发的跳转则由路由库内部拦截处理。
   - 特点：URL 美观，但需要服务端配合配置回退到 `index.html` 以防刷新 404。

---

## 前端项目中有哪些副作用

**副作用（Side Effect）** 是指函数或组件在计算和渲染之外，对外部环境产生的影响或依赖外部不可预测的状态。

**常见的前端副作用包括：**

- **网络请求**：调用 `fetch` / `axios` 获取或提交数据。
- **手动操作 DOM**：修改 `document.title`、操作原生 DOM 元素、绑定 `window` 全局事件（如 `resize`、`scroll`）。
- **定时器**：`setTimeout`、`setInterval`、`requestAnimationFrame`。
- **浏览器存储与外部 API**：读写 `localStorage`、`cookie`、`IndexDB`。
- **订阅机制**：建立 WebSocket 连接、订阅事件总线（EventBus）。
- _(注：在组件卸载时，必须清理定时器、事件监听和订阅等副作用，防止内存泄漏。)_

---

## React/Vue 中受控组件与不受控组件的区别

这一概念主要针对**表单元素**（如 `<input>`、`<select>`、`<textarea>`）：

- **受控组件（Controlled Component）**：
  - 表单元素的值**完全由框架的状态（State/Data）接管**。用户输入时通过事件更新状态，状态再驱动表单显示（如 React 中的 `value` + `onChange`，Vue 中的 `v-model`）。
  - **优点**：数据流清晰，便于实现实时表单校验、联动控制和格式化输入。
- **不受控组件（Uncontrolled Component）**：
  - 表单元素的值**由 DOM 自身内部维护**，不与框架状态实时绑定。只有在需要时（如点击提交），才通过 `ref` 直接从真实 DOM 中读取值（如 `inputRef.value`）。
  - **优点**：代码简单、无需频繁触发重渲染，适合集成第三方非受控 DOM 库或处理 `<input type="file">` 文件上传。

---

## React/Vue 中兄弟组件如何进行通信

1. **状态提升（最推荐的通用方案）**：将两个兄弟组件共享的数据和修改方法提升到它们**共同的父组件**中。父组件通过 `props` 将数据向下传递，兄弟组件通过回调/事件通知父组件更新状态。
2. **全局状态管理**：使用 Redux / Zustand（React）或 Pinia / Vuex（Vue）管理共享状态，兄弟组件直接订阅和修改 Store。
3. **上下文共享**：React 的 `Context API` 或 Vue 的 `provide` / `inject`（由共同祖先提供状态和修改方法）。
4. **事件总线（发布-订阅模式）**：使用 `mitt` 或自定义 EventBus，一个组件触发事件（`emit`），另一个组件监听事件（`on`）。_(注意在组件卸载时移除监听，避免内存泄漏)_

---

## 在虚拟 DOM 中进行 diff 算法时，介绍当根据 key 对数组进行重用时的算法

以现代框架（如 Vue 3 快速 Diff 算法）为例，当新旧子节点数组都带有 `key` 时，重用节点的算法主要分为以下步骤：

1. **双端预处理（首尾同步）**：
   - 从头部开始逐个比对相同 `key` 的节点，直接复用并 `patch`，直到遇到不同 `key` 停止。
   - 从尾部开始逐个比对相同 `key` 的节点，直接复用并 `patch`，直到遇到不同 `key` 停止。
2. **处理纯新增或纯删除**：
   - 如果旧数组已遍历完而新数组还有剩余，直接批量挂载剩余新节点。
   - 如果新数组已遍历完而旧数组还有剩余，直接批量卸载剩余旧节点。
3. **处理中间乱序部分（核心重用逻辑）**：
   - 为新数组的乱序部分建立 **`key -> newIndex` 的哈希映射表**（查询复杂度 $O(1)$）。
   - 遍历旧数组的乱序部分：通过 `key` 在映射表中查找。
     - 找不到：说明该旧节点已被删除，直接卸载。
     - 找到了：复用该节点并进行 `patch` 更新，同时记录新节点在旧数组中的位置索引（构成 `newIndexToOldIndexMap` 数组）。
   - **最小化 DOM 移动**：根据记录的索引映射数组，计算出**最长递增子序列（LIS）**。处于最长递增子序列中的节点相对顺序未变，**无需移动**；倒序遍历新数组乱序部分，将其余需要移动的节点精准插入到对应位置，并将映射值为 0 的新节点挂载到 DOM 中。
