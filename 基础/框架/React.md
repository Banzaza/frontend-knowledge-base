# React 面试题完整答案

## 说说对React的理解？有哪些特性？

React 是一个用于构建用户界面的声明式、高效且灵活的 JavaScript 库（专注于视图层）。
**核心特性：**

- **声明式设计**：只需描述 UI 应该是什么样子，React 会在数据变化时自动高效更新视图。
- **单向数据流**：数据自顶向下（父到子）流动，状态变更可预测，易于调试。
- **Virtual DOM 与 Diff 算法**：通过内存中的虚拟 DOM 对比差异，最小化真实 DOM 操作。
- **JSX 语法**：JavaScript 的语法扩展，让模板编写更直观灵活。
- **跨平台**：通过 React Native、React 360 等实现“一次学习，随处编写”。

## 说说 Real DOM和 Virtual DOM 的区别？优缺点？

**区别：**

- **Real DOM**：浏览器真实的文档对象模型，结构庞大，直接操作会频繁触发重排（Reflow）和重绘（Repaint），开销大。
- **Virtual DOM**：用普通 JS 对象描述真实 DOM 结构的轻量级抽象层，更新时先在内存中 Diff 计算出最小变更，再批量更新真实 DOM。

**Virtual DOM 优缺点：**

- **优点**：保证性能下限（无需手动优化 DOM 操作即可有不错的性能）；跨平台能力强（可渲染到 Web、Native、Canvas 等）；提升开发体验（声明式开发）。
- **缺点**：首次渲染由于多了一层计算，可能比直接操作真实 DOM 略慢；在极致性能要求下，不如手动精细化操作真实 DOM；会占用一定的额外内存。

## 说说 React 生命周期有哪些不同阶段？每个阶段对应的方法是？

以 React 16.4+ 类组件生命周期为例，分为三个阶段：

1. **挂载阶段（Mounting）**：
   - `constructor()`：初始化 state 和绑定事件。
   - `static getDerivedStateFromProps(props, state)`：根据 props 派生 state。
   - `render()`：返回 JSX，渲染视图。
   - `componentDidMount()`：组件挂载到 DOM 后执行，适合发请求、订阅事件、操作 DOM。
2. **更新阶段（Updating）**：
   - `static getDerivedStateFromProps(props, state)`
   - `shouldComponentUpdate(nextProps, nextState)`：控制是否重新渲染，用于性能优化。
   - `render()`
   - `getSnapshotBeforeUpdate(prevProps, prevState)`：在 DOM 更新前获取快照（如滚动位置），返回值传给 `componentDidUpdate`。
   - `componentDidUpdate(prevProps, prevState, snapshot)`：DOM 更新后执行。
3. **卸载阶段（Unmounting）**：
   - `componentWillUnmount()`：组件卸载前执行，用于清理定时器、取消请求、解绑事件。
4. **错误处理阶段**：
   - `static getDerivedStateFromError(error)` / `componentDidCatch(error, info)`。

## state 和 props有什么区别？

- **来源与可变性**：`state` 是组件内部维护的私有状态，可通过 `setState` / `useState` 修改；`props` 是外部（父组件）传入的数据，在组件内部是**只读（不可变）**的。
- **作用**：`state` 用于管理组件自身随时间变化的数据；`props` 用于父子组件通信和组件复用配置。
- **共同点**：两者的变化都会触发组件的重新渲染。

## super()和super(props)有什么区别？

在 ES6 类继承中，子类必须在 `constructor` 中调用 `super()` 才能使用 `this`。

- **调用 `super(props)`**：会在 `constructor` 内部就将 `this.props` 赋值好，因此在构造函数中可以直接访问 `this.props`。
- **仅调用 `super()`**：在 `constructor` 内部访问 `this.props` 会是 `undefined`（尽管 React 在构造函数执行完毕后仍会将 `props` 挂载到实例上，导致 `render` 等方法中能正常访问）。
- **结论**：如果需要在 `constructor` 中使用 `this.props`，必须传 `props` 给 `super(props)`。

## 说说React中的setState执行机制

- **批量更新（Batching）**：为了减少不必要的渲染，React 会将同一事件循环中的多次 `setState` 合并为一次更新。
- **异步与同步表现**：
  - 在 **React 18 之前**：在合成事件和生命周期中，`setState` 表现为**异步**（批量更新）；在 `setTimeout`、原生 DOM 事件等脱离 React 调度的回调中表现为**同步**。
  - 在 **React 18 及之后**：引入了 **Automatic Batching（自动批处理）**，无论在合成事件、`setTimeout`、Promise 还是原生事件中，`setState` 默认都是**异步批量更新**（如需强制同步更新，可使用 `ReactDOM.flushSync`）。
- **对象形式 vs 函数形式**：多次传入对象会被浅合并（类似 `Object.assign`），后者覆盖前者；传入函数 `setState(prev => ...)` 会按队列顺序依次执行，能拿到最新状态。

## 说说React的事件机制？

React 实现了一套自己的**合成事件（SyntheticEvent）**机制，并未将事件直接绑定在具体的 DOM 节点上，而是采用**事件委托**：

- **委托位置**：React 16 委托在 `document` 上；React 17+ 改为委托在应用的**根节点（root container）**上（方便多版本 React 共存）。
- **执行流程**：原生事件触发 -> 冒泡到 root 节点 -> React 拦截并构造 `SyntheticEvent` 对象 -> 收集组件树上对应的捕获/冒泡事件回调 -> 按顺序执行。
- **优势**：消除浏览器兼容性差异；减少内存消耗（无需在每个节点绑定监听）；统一管理事件并配合批量更新机制。

## React事件绑定的方式有哪些？区别？

主要针对类组件（函数组件直接传函数即可）：

1. **在 `render` 中使用 `bind`**：`onClick={this.handleClick.bind(this)}`。缺点：每次渲染都会创建新函数，影响子组件性能优化。
2. **在 `render` 中使用箭头函数**：`onClick={() => this.handleClick()}`。优点：方便传参；缺点：同样每次渲染都会生成新函数。
3. **在 `constructor` 中 `bind`**：`this.handleClick = this.handleClick.bind(this)`。优点：只绑定一次，性能好；缺点：代码略繁琐。
4. **类属性箭头函数（推荐）**：`handleClick = () => {}`。优点：语法简洁，`this` 自动绑定实例，且只创建一次。

## React构建组件的方式有哪些？区别？

1. **函数组件（Function Component）**：本质是接收 `props` 返回 JSX 的纯函数。配合 React Hooks 后拥有了状态和生命周期能力，代码更简洁、无 `this` 指向问题、易于逻辑复用，是目前官方推荐的主流方式。
2. **类组件（Class Component）**：继承 `React.Component` 或 `React.PureComponent`。拥有完整的生命周期和 `this.state`，但代码相对冗长，存在 `this` 绑定和逻辑复用困难（需靠 HOC/Render Props）的问题。
3. **React.createClass（已废弃）**：ES5 时代的写法。

## React中组件之间如何通信？

- **父传子**：通过 `props` 传递数据。
- **子传父**：父组件通过 `props` 传递回调函数，子组件调用该函数并传参。
- **兄弟组件**：状态提升（提升到共同的父组件中管理）。
- **跨层级组件**：使用 `React.createContext` + `useContext`。
- **全局/复杂状态管理**：使用 Redux、Zustand、MobX、Recoil 等状态管理库。
- **发布订阅模式**：如 EventBus（`events`、`mitt` 库），较少推荐，易导致数据流混乱。

## React中的key有什么作用？

`key` 是 React 用于追踪列表中哪些元素被修改、添加或移除的**唯一标识**。

- **作用**：在 Diff 算法对比同级列表节点时，React 通过 `key` 快速判断新旧节点是否为同一个元素，从而最大限度地**复用现有 DOM 节点和组件实例**，避免不必要的销毁与重建，提升渲染性能，同时防止组件内部状态错乱。

## 说说对React refs 的理解？应用场景？

`ref` 提供了一种允许我们直接访问真实 DOM 节点或在 `render` 方法中创建的 React 元素/组件实例的方式，同时也可用作保存跨渲染周期的可变值（`useRef` 改变 `.current` 不会触发重新渲染）。
**应用场景：**

- 管理焦点（如自动聚焦输入框）、文本选择或媒体播放（控制 `<video>`/`<audio>`）。
- 触发强制动画或测量 DOM 尺寸/位置。
- 集成第三方非 React 的 DOM 库（如 ECharts、D3.js）。
- 在函数组件中保存定时器 ID、上一次的 state/props 值等。

## 说说对React中类组件和函数组件的理解？有什么区别？

- **心智模型不同**：类组件基于面向对象，通过 `this` 获取最新状态（可变）；函数组件基于函数式编程，每次渲染都有独立的 `props` 和 `state`（捕获当前渲染的值，即 Capture Value 特性）。
- **状态与生命周期**：类组件使用 `this.state` 和生命周期方法；函数组件使用 `useState`、`useEffect` 等 Hooks。
- **逻辑复用**：类组件依赖 HOC 和 Render Props，易产生嵌套地狱；函数组件依赖自定义 Hook，扁平且清晰。
- **特殊能力**：目前只有类组件能实现 `ErrorBoundary`（`componentDidCatch` / `getDerivedStateFromError`）。

## 说说对受控组件和非受控组件的理解？应用场景？

- **受控组件**：表单元素的值完全由 React 的 `state` 控制，每次输入通过 `onChange` 更新 `state`，从而更新表单值。
  - _场景_：需要实时表单校验、联动控制、格式化输入、禁用提交按钮等绝大多数业务场景。
- **非受控组件**：表单数据交由 DOM 节点自身维护，React 通过 `ref` 在需要时（如提交时）直接从 DOM 中获取值。
  - _场景_：文件上传（`<input type="file" />` 只能是非受控的）、集成第三方非 React 表单库、对性能要求极高且无需实时校验的简单表单。

## 说说对高阶组件的理解？应用场景?

**高阶组件（HOC）**是一个函数，它接收一个组件作为参数，并返回一个经过增强的新组件（类似装饰器模式）。
**应用场景：**

- **权限控制**：判断用户是否登录或有权限，决定渲染目标组件还是重定向。
- **日志埋点/性能监控**：统一包裹组件，在挂载/卸载时上报数据。
- **数据注入**：如早期 Redux 的 `connect`、React Router 的 `withRouter`。
- **代码复用**：抽离多个组件共用的状态或逻辑（现代 React 中大多已被自定义 Hooks 替代）。

## 说说对React Hooks的理解？解决了什么问题？

Hooks 是 React 16.8 引入的特性，允许在不编写 class 的情况下使用 state 以及其他 React 特性。
**解决的问题：**

1. **组件间状态逻辑难以复用**：替代了 HOC 和 Render Props 带来的“嵌套地狱”，通过自定义 Hook 实现扁平化复用。
2. **复杂组件难以理解**：类组件中相关逻辑被拆分到不同生命周期（如 `componentDidMount` 订阅，`componentWillUnmount` 取消），Hooks 按功能将相关逻辑聚合在同一个 `useEffect` 中。
3. **Class 带来的心智负担**：消除了令人困惑的 `this` 指向绑定问题，也更利于代码压缩和编译优化。

## 说说react中引入css的方式有哪几种？区别？

1. **内联样式（Inline Styles）**：`style={{ color: 'red' }}`。无作用域冲突、动态方便；但不支持伪类/媒体查询，性能略差。
2. **普通外部 CSS 文件**：`import './App.css'`。简单直接，但属于全局样式，极易发生类名冲突。
3. **CSS Modules**：`import styles from './App.module.css'`。自动生成唯一哈希类名，完美解决局部作用域冲突，支持原生 CSS 特性。
4. **CSS-in-JS**：如 `styled-components`、`Emotion`。样式与组件高度内聚，支持动态 props 传参；缺点是增加运行时开销和打包体积。
5. **原子化 CSS**：如 `Tailwind CSS`。开发效率极高、打包体积小、无命名烦恼；缺点是 HTML 类名较长。

## 在react中组件间过渡动画如何实现？

1. **原生 CSS 过渡/动画**：通过 state 切换类名，配合 CSS `transition` 或 `@keyframes` 实现（但无法直接处理组件卸载时的离场动画）。
2. **`react-transition-group`**：官方推荐的轻量库，提供 `CSSTransition`、`TransitionGroup` 等组件，能精准控制元素入场/离场的生命周期类名。
3. **专业动画库**：如 **`Framer Motion`**（目前生态最流行，声明式 API，支持手势、布局动画和 `AnimatePresence` 离场动画）或 **`React Spring`**（基于弹簧物理模型）。

## 说说你对Redux的理解？其工作原理？

Redux 是一个独立于框架的可预测状态容器，遵循**三大原则**：单一数据源（Single Store）、State 是只读的、使用纯函数（Reducer）来执行修改。
**工作原理（单向数据流）：**

1. 视图（View）触发一个 `Action`（描述发生了什么的对象）。
2. 通过 `store.dispatch(action)` 将 Action 派发给 Store。
3. Store 将当前的 `state` 和 `action` 传给 `Reducer`（纯函数）。
4. `Reducer` 计算并返回一个全新的 `state`。
5. Store 保存新 `state`，并通知所有订阅者（`store.subscribe`）更新视图。

## 说说对Redux中间件的理解？常用的中间件有哪些？实现原理？

**理解**：Redux 中间件位于 `dispatch(action)` 和到达 `reducer` 之间，用于扩展 `dispatch` 的能力（如处理异步请求、打印日志、错误上报）。
**常用中间件**：

- `redux-thunk`：允许 `dispatch` 一个函数，在函数内执行异步操作后再 `dispatch` 普通对象。
- `redux-saga`：基于 ES6 Generator，擅长处理复杂异步流（取消、竞态、重试）。
- `redux-logger`：在控制台打印每次状态变更前后的日志。
  **实现原理**：利用函数式编程的**洋葱模型**和 `applyMiddleware` + `compose`（函数组合），对原始的 `store.dispatch` 进行层层包装增强，每个中间件签名为 `store => next => action => { ... }`。

## 你在React项目中是如何使用Redux的? 项目结构是如何划分的？

现代 React 项目推荐使用官方工具集 **Redux Toolkit (RTK)** 配合 `react-redux`（使用 `Provider`、`useSelector`、`useDispatch`）。
**项目结构划分（推荐按功能模块 Feature-based / Ducks 模式）：**

```text
src/
├── store/
│   └── index.ts          # configureStore 汇总所有 reducer
├── features/
│   ├── user/
│   │   ├── userSlice.ts  # createSlice 定义 state、reducers、异步 thunk
│   │   └── UserProfile.tsx
│   └── cart/
│       ├── cartSlice.ts
│       └── CartList.tsx
```

## 说说你对React Router的理解？常用的Router组件有哪些？

React Router 是 React 生态的标准路由库，用于在单页应用（SPA）中实现 URL 与 UI 视图的同步映射，无需刷新整个页面即可切换视图。
**常用组件（以 v6 为例）：**

- `BrowserRouter` / `HashRouter`：路由容器，决定路由模式。
- `Routes` / `Route`：路由匹配与渲染规则。
- `Link` / `NavLink`：声明式导航链接（`NavLink` 支持激活态样式）。
- `Outlet`：嵌套路由中用于渲染子路由的占位符。
- `Navigate`：用于路由重定向。
- 常用 Hooks：`useNavigate`、`useParams`、`useLocation`、`useSearchParams`。

## 说说React Router有几种模式？实现原理？

主要有两种常用模式（另外还有 `MemoryRouter` 用于测试/RN）：

1. **Hash 模式（`HashRouter`）**：
   - URL 中带有 `#`（如 `http://a.com/#/home`）。
   - **原理**：利用 `window.location.hash` 改变 URL 而不触发页面刷新，通过监听 `window.addEventListener('hashchange')` 来感知路由变化并渲染对应组件。无需服务端配置。
2. **History 模式（`BrowserRouter`）**：
   - URL 美观，无 `#`（如 `http://a.com/home`）。
   - **原理**：基于 HTML5 History API（`history.pushState` / `history.replaceState`）修改地址栏而不刷新页面，通过监听 `popstate` 事件响应前进/后退。需要服务端配置 fallback（将所有未匹配路径重定向到 `index.html`），否则刷新会 404。

## 说说你对immutable的理解？如何应用在react项目中？

**Immutable（不可变数据）**指一旦创建就不能被更改的数据。任何修改操作都会返回一个新的对象，同时通过**结构共享（Structural Sharing）**复用未改变的节点，避免深拷贝带来的性能损耗。
**在 React 中的应用：**

- React 依赖**浅比较**（如 `React.memo`、`PureComponent`）来判断是否需要重新渲染。
- 如果直接修改原对象，引用地址不变会导致视图不更新；如果每次深拷贝又太耗性能。
- 使用 `Immutable.js` 或更现代的 **`Immer`**（RTK 内置），既保证了数据不可变性（引用改变触发精准更新），又避免了深拷贝开销，大幅提升 `shouldComponentUpdate` / `memo` 的对比效率。

## 说说React render方法的原理？在什么时候会被触发？

**原理**：`render` 方法（或函数组件本身）负责将当前的 `props` 和 `state` 转化为 React 元素（Virtual DOM 树）。它应该是一个纯函数，不包含副作用。
**触发时机：**

1. 组件首次挂载时。
2. 组件自身调用 `setState` / `useState` 的 setter（且新旧值 `Object.is` 不相等）。
3. 父组件重新渲染时，默认会触发所有子组件重新渲染（即使 `props` 没变，除非使用了 `React.memo` / `PureComponent`）。
4. 组件订阅的 `Context` 值发生变化时。
5. 类组件调用 `forceUpdate()` 时。

## 说说你是如何提高组件的渲染效率的？在React中如何避免不必要的render？

1. **使用 `React.memo` / `PureComponent`**：对组件 props 进行浅比较，相同则跳过渲染。
2. **使用 `useMemo` 和 `useCallback`**：缓存计算结果和函数引用，防止传给 `React.memo` 子组件时因引用变化导致优化失效。
3. **状态就近原则（State Colocation）**：将状态尽量下放到真正使用它的子组件中，缩小重渲染范围。
4. **内容提升（Lifting Content Up）**：将不需要随状态变化的子组件通过 `props.children` 传入，利用 React 元素引用不变的特性跳过其重渲染。
5. **避免在 render 中直接创建新对象/内联函数**（当传递给被 memo 的子组件时）。
6. **合理拆分 Context**：将高频变化和低频变化的状态拆分到不同的 Context 中。

## 说说React diff的原理是什么？

React Diff 算法用于对比新旧两棵 Virtual DOM 树，找出最小更新集合。为了降低复杂度，它基于**三大策略（启发式假设）**：

1. **Tree Diff（分层比较）**：只对同一层级的节点进行比较，不跨层级移动节点（跨层级直接销毁重建）。
2. **Component Diff（类型比较）**：不同类型的组件直接销毁旧树、创建新树；相同类型的组件则继续比较其属性和子节点。
3. **Element Diff（同级列表比较）**：同一层级的子节点通过唯一 `key` 进行标识，从而实现节点的精准复用、移动、新增或删除。

## 说说对Fiber架构的理解？解决了什么问题？

**解决的问题**：React 15 及之前的协调（Reconciliation）是**递归同步执行**的（Stack Reconciler）。一旦组件树庞大，JS 长时间占用主线程，会导致浏览器无法响应用户输入、动画掉帧卡顿。
**Fiber 架构的理解**：

- **数据结构层面**：Fiber 是一个链表结构的 JS 对象，每个节点通过 `child`、`sibling`、`return` 指针连接，记录了组件状态、DOM 信息、副作用等，使得遍历过程可以随时**中断和恢复**。
- **调度机制层面**：将渲染任务拆分为一个个微小的工作单元（时间切片 Time Slicing），配合调度器（Scheduler）在浏览器空闲帧执行，并引入**任务优先级**（如用户输入高优先级，数据渲染低优先级），高优先级任务可打断低优先级任务，从而保证页面流畅。

## 说说React Jsx转换成真实DOM过程？

1. **编译阶段（Babel / SWC）**：将 JSX 语法编译为 `React.createElement(type, props, ...children)`（React 17+ 新转换器为 `_jsx(...)`）函数调用。
2. **生成 Virtual DOM**：执行 `createElement` / `_jsx`，返回描述 UI 结构的普通 JS 对象（React Element）。
3. **协调阶段（Reconciliation）**：React 根据 React Element 构建/更新 Fiber 树，通过 Diff 算法计算出需要变更的节点，打上副作用标记（Flags）。
4. **提交阶段（Commit）**：根据 Fiber 树上的标记，批量操作浏览器原生 DOM API（如 `document.createElement`、`appendChild` 等），将虚拟节点渲染为真实 DOM 并挂载到页面。

## 说说 React 性能优化的手段有哪些？

- **减少不必要的渲染**：`React.memo`、`useMemo`、`useCallback`、状态就近、Context 拆分。
- **长列表优化**：使用虚拟列表（`react-window`、`react-virtualized`）只渲染可视区域元素。
- **代码分割与懒加载**：使用 `React.lazy` + `Suspense` 按需加载路由和大型组件。
- **并发特性（React 18+）**：使用 `useTransition`、`useDeferredValue` 将非紧急更新降级，避免阻塞交互。
- **构建与资源优化**：Tree Shaking、图片懒加载、开启生产模式构建（移除开发环境校验代码）。

## 说说你在React项目是如何捕获错误的？

1. **Error Boundary（错误边界）**：使用实现了 `static getDerivedStateFromError` 和 `componentDidCatch` 的类组件包裹子组件树，捕获渲染期间、生命周期及构造函数中的错误，展示降级 UI 并上报监控。
2. **`try / catch`**：用于捕获 Error Boundary 无法捕获的错误，包括**事件处理器中的错误**、**异步代码（`setTimeout`、Promise）中的错误**。
3. **全局错误监听**：`window.onerror` 和 `window.addEventListener('unhandledrejection')` 作为兜底，捕获未处理的全局异常和 Promise 拒绝，上报至 Sentry 等监控平台。

## 说说React服务端渲染怎么做？原理是什么？

**怎么做**：

- 现代项目通常直接使用成熟框架，如 **Next.js** 或 **Remix**。
- 手动搭建则通过 Node.js 服务器（Express/Koa）调用 `react-dom/server` 提供的 `renderToString` 或流式 API `renderToPipeableStream`。

**原理**：

1. 浏览器请求页面，Node 服务器获取数据并运行 React 代码，将组件渲染为 HTML 字符串返回给浏览器。
2. 浏览器直接解析并展示 HTML（首屏快、利于 SEO）。
3. 浏览器加载客户端 JS 包，React 执行 **Hydration（水合）**：复用服务端生成的 DOM 结构，为其绑定事件监听器和初始化状态，使页面变成可交互的 SPA。

## 说说你在使用React 过程中遇到的常见问题？如何解决?

1. **闭包陷阱（Stale Closure）**：在 `useEffect` 或定时器中访问到旧的 state。_解决_：正确填写依赖数组、使用函数式更新 `setState(prev => ...)` 或使用 `useRef` 保存最新值。
2. **`useEffect` 无限循环**：在 `useEffect` 中更新了依赖项本身，或依赖了每次渲染都新建的对象/函数。_解决_：用 `useMemo`/`useCallback` 稳定引用，或移出不必要的依赖。
3. **列表渲染 key 使用 index 导致状态错乱**：在列表增删/排序时出现异常。_解决_：使用数据唯一 ID 作为 `key`。
4. **组件卸载后异步请求仍调用 `setState`**：可能导致内存泄漏或竞态问题。_解决_：在 `useEffect` 清理函数中设置 `ignore` 标志位或使用 `AbortController` 取消请求。

## 当新入职一家公司时，如何快速搭建开发环境并让应用跑起来

1. **阅读文档**：优先查看仓库的 `README.md`、`CONTRIBUTING.md` 以及内部 Wiki，了解技术栈和启动步骤。
2. **对齐环境版本**：检查 `.nvmrc`、`.node-version` 或 `package.json` 中的 `engines`，使用 `nvm` 切换对应 Node 版本；确认包管理器（npm/yarn/pnpm）及公司私有源（`.npmrc`）。
3. **配置环境变量与权限**：向同事或导师获取 `.env.local` 环境变量配置、测试账号、VPN/代理及内网 API 权限。
4. **安装与启动**：执行依赖安装命令并启动开发服务器，若遇报错先查文档/Git 提交记录，再针对性向同事求助，同时顺手完善过时的入职文档。

## 了解 React 中的 ErrorBoundary 吗，它有那些使用场景

**ErrorBoundary（错误边界）**是 React 中一种特殊的**类组件**，通过定义 `static getDerivedStateFromError`（渲染备用 UI）或 `componentDidCatch`（记录错误日志），可以捕获其子组件树任何位置的 JavaScript 错误，防止整个应用白屏崩溃。
**使用场景：**

- **应用顶层兜底**：包裹整个 App，发生未知崩溃时展示友好的错误提示页和“刷新重试”按钮。
- **独立模块隔离**：包裹侧边栏、图表卡片、第三方插件等非核心模块，某个卡片报错不影响页面其他功能正常使用。
- **路由级隔离**：包裹各个路由页面，防止单个页面异常影响导航栏切换。

## 有没有使用过 react hooks，它带来了那些便利

使用过。带来的核心便利包括：

1. **极致的逻辑复用**：通过自定义 Hooks（如 `useFetch`、`useDebounce`）轻松抽离和共享状态逻辑，告别 HOC 嵌套地狱。
2. **代码更内聚易读**：按业务功能而非生命周期组织代码，挂载与清理逻辑写在一起，不易遗漏内存清理。
3. **告别 `this` 烦恼**：函数式写法更简洁，无需手动绑定 `this`，代码量大幅减少。
4. **更好的类型推导**：配合 TypeScript 时，函数组件和 Hooks 的类型定义比类组件更自然简单。

## 如何使用 react hooks 实现一个计数器的组件

```jsx
import React, { useState } from "react";

function Counter({ initialCount = 0 }) {
  const [count, setCount] = useState(initialCount);

  return (
    <div>
      <p>当前计数：{count}</p>
      <button onClick={() => setCount((prev) => prev - 1)}>-1</button>
      <button onClick={() => setCount((prev) => prev + 1)}>+1</button>
      <button onClick={() => setCount(initialCount)}>重置</button>
    </div>
  );
}

export default Counter;
```

## React 中，cloneElement 与 createElement 各是什么，有什么区别

- **`React.createElement(type, props, ...children)`**：根据传入的组件类型（字符串标签或 React 组件）、属性和子元素，**创建一个全新的 React 元素**（JSX 编译后的产物）。
- **`React.cloneElement(element, props, ...children)`**：以一个**已有的 React 元素**为蓝本，克隆并返回一个新的 React 元素，同时可以合并新的 `props`、保留原有的 `key` 和 `ref`，或替换子元素。
- **区别**：`createElement` 是“从无到有”创建元素；`cloneElement` 是“基于现有元素”进行浅拷贝和属性增强（常用于组件库中父组件向 `props.children` 隐式注入属性）。

## 使用 react 实现一个通用的 message 组件

核心思路：通过 `createRoot`（React 18+）动态挂载一个全局容器到 `document.body`，暴露命令式 API（如 `message.success()`）控制消息队列的增删与自动销毁。

```jsx
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

let addMessageFn = null;

function MessageContainer() {
  const [list, setList] = useState([]);

  useEffect(() => {
    addMessageFn = (msg) => {
      const id = Date.now() + Math.random();
      setList((prev) => [...prev, { id, ...msg }]);
      setTimeout(() => {
        setList((prev) => prev.filter((item) => item.id !== id));
      }, msg.duration || 3000);
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        top: 20,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
      }}
    >
      {list.map((item) => (
        <div
          key={item.id}
          style={{
            padding: "8px 16px",
            margin: "8px 0",
            background: "#333",
            color: "#fff",
            borderRadius: 4,
          }}
        >
          [{item.type}] {item.content}
        </div>
      ))}
    </div>
  );
}

// 初始化挂载容器
const div = document.createElement("div");
document.body.appendChild(div);
createRoot(div).render(<MessageContainer />);

export const message = {
  info: (content, duration) =>
    addMessageFn?.({ type: "info", content, duration }),
  success: (content, duration) =>
    addMessageFn?.({ type: "success", content, duration }),
  error: (content, duration) =>
    addMessageFn?.({ type: "error", content, duration }),
};
```

## 如何使用 react hooks 实现 useFetch 请求数据

需要考虑 `loading`、`data`、`error` 状态，以及组件卸载或 URL 变化时的**请求取消（防止竞态和内存泄漏）**。

```jsx
import { useState, useEffect } from "react";

function useFetch(url, options) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(url, { ...options, signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
        return res.json();
      })
      .then((json) => setData(json))
      .catch((err) => {
        if (err.name !== "AbortError") setError(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}
```

## react 如何使用 render prop component 请求数据

Render Prop 指组件接收一个返回 React 元素的函数作为 prop（通常是 `render` 或 `children`），将数据状态作为参数传给该函数。

```jsx
class DataFetcher extends React.Component {
  state = { data: null, loading: true };

  componentDidMount() {
    fetch(this.props.url)
      .then((res) => res.json())
      .then((data) => this.setState({ data, loading: false }));
  }

  render() {
    return this.props.render(this.state);
  }
}

// 使用方式
<DataFetcher
  url="/api/user"
  render={({ data, loading }) =>
    loading ? <p>Loading...</p> : <div>{data.name}</div>
  }
/>;
```

## React Portal 有哪些使用场景

`ReactDOM.createPortal(child, container)` 可以将子节点渲染到父组件 DOM 层级之外的任意真实 DOM 节点中，同时**保持在 React 组件树中的事件冒泡和 Context 传递**。
**使用场景：**

- 全局弹窗（Modal / Dialog）
- 抽屉（Drawer）
- 悬浮提示（Tooltip / Popover）
- 全局消息通知（Message / Toast）
  _(核心目的是避免受到父容器 `overflow: hidden` 或 `z-index` 层叠上下文的限制)_。

## 什么是 virtual DOM，它的引入带了什么好处

**Virtual DOM** 是用轻量级 JavaScript 对象模拟真实 DOM 结构的树状数据模型。
**带来的好处：**

1. **声明式编程**：开发者只需关注状态，无需手动繁琐地操作真实 DOM。
2. **减少不必要的 DOM 操作**：通过 Diff 算法批量计算最小差异后再更新，保证了应用性能的下限。
3. **跨平台渲染**：虚拟 DOM 只是 JS 对象，可以通过不同的渲染器映射到 Web DOM、iOS/Android 原生视图（React Native）、Canvas 或服务端 HTML 字符串。

## react 与 vue 数组中 key 的作用是什么

两者的核心作用完全一致：在虚拟 DOM 的 Diff 算法中，`key` 作为同级列表节点的**唯一标识**，帮助框架准确识别哪些元素被复用、移动、新增或删除，从而避免不必要的 DOM 销毁重建，并防止组件内部状态（如输入框内容、勾选状态）在列表顺序变化时发生错乱。

## react 中 ref 是干什么用的，有哪些使用场景

`ref` 用于获取真实 DOM 节点或组件实例的引用，在 Hooks 中 `useRef` 还用于存储跨渲染周期不变的可变数据（修改 `.current` 不触发重新渲染）。
**使用场景**：聚焦输入框、控制音视频播放、获取 DOM 宽高/滚动位置、集成第三方非 React DOM 库、在函数组件中保存定时器 ID 或上一次的 state 值。

## 如何使用 react/vue 实现一个 message API

核心思路是**命令式调用 + 动态挂载**：

- **React**：创建一个独立 DOM 容器挂在 `body` 下，利用 `ReactDOM.createRoot` 渲染消息列表管理组件，对外暴露 `message.success(text)` 等方法向列表推入数据，并通过 `setTimeout` 自动移除。（具体代码见上文“通用 message 组件”）。
- **Vue 3**：利用 `createVNode` 创建消息组件的虚拟节点，通过 `render(vnode, container)` 挂载到 `document.body` 上，动画结束或定时器到期后调用 `render(null, container)` 销毁并移除节点。

## react hooks 中如何模拟 componentDidMount

使用 `useEffect` 并将**第二个参数（依赖数组）设为空数组 `[]`**：

```jsx
useEffect(() => {
  // 这里的代码只会在组件首次挂载后执行一次
  console.log("componentDidMount");
}, []);
```

_(注意：在 React 18 严格模式的开发环境下会执行两次以检测副作用清理，生产环境只执行一次)_。

## 如果使用 SSR，可以在 created/componentWillMount 中访问 localStorage 吗

**不可以。**
在 SSR（服务端渲染）中，Vue 的 `created` 和 React 的 `componentWillMount`（以及组件函数体本身）都会在 **Node.js 服务端**执行，而 Node 环境中不存在浏览器的 `window` 和 `localStorage` 对象，直接访问会抛出 `ReferenceError: localStorage is not defined`。
**正确做法**：应在仅在客户端执行的生命周期（如 React 的 `useEffect` / `componentDidMount`，Vue 的 `mounted`）中访问，或先判断 `typeof window !== 'undefined'`。

## react hooks 如何替代或部分替代 redux 功能

使用 **`useContext` + `useReducer`** 组合：

1. 用 `useReducer` 定义类似 Redux 的 `reducer` 和初始状态，返回 `[state, dispatch]`。
2. 用 `createContext` 创建上下文，在顶层组件通过 `Provider` 将 `state` 和 `dispatch` 向下透传。
3. 子组件通过 `useContext` 读取状态并派发 action。
   _局限性_：相比 Redux，缺少中间件生态、时间旅行调试，且 Context 变化会导致所有消费该 Context 的组件重新渲染，适合中小型应用的局部或全局状态共享。

## 如何实现一个 react hook，你有没有自己写过一个

自定义 Hook 本质是一个**以 `use` 开头的普通 JavaScript 函数**，其内部可以调用其他内置 Hooks（如 `useState`、`useEffect`）来封装可复用的状态逻辑。
**示例：实现一个防抖 Hook `useDebounce`**

```jsx
import { useState, useEffect } from "react";

function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
```

## 在 react/vue 中数组是否可以以在数组中的次序为 key

- **可以的情况**：仅当列表是**静态的**（不会增删、排序、过滤），且列表项内部没有非受控状态（如输入框）时，使用 `index` 才不会出问题。
- **不可以的情况（绝大多数场景）**：一旦涉及在列表头部/中间插入、删除或重新排序，使用 `index` 会导致 `key` 与实际数据错位，引起**多余的 DOM 更新（性能下降）**以及**组件内部状态错乱**（例如删除第一项后，第二项继承了第一项的输入框内容）。

## React 中 fiber 是用来做什么的

Fiber 是 React 16 引入的新协调引擎，核心目的是**解决大型应用渲染时的主线程阻塞卡顿问题**。
它通过将树状递归遍历改为**链表遍历**，实现了：

1. **任务可中断与恢复（时间切片）**：将渲染工作拆分成小块，每帧只执行一小段时间，把控制权交还给浏览器处理动画和输入。
2. **优先级调度**：区分高优先级任务（如点击、输入）和低优先级任务（如数据列表渲染），支持高优先级打断低优先级。

## React hooks 中 useCallback 的使用场景是什么

`useCallback` 用于缓存**函数引用**，避免组件每次重渲染时都创建新的函数实例。
**主要使用场景：**

1. **配合 `React.memo`**：当向被 `React.memo` 包裹的子组件传递回调函数作为 prop 时，使用 `useCallback` 保持函数引用稳定，防止子组件无效重渲染。
2. **作为 `useEffect` 的依赖项**：当某个函数被用作 `useEffect` 的依赖数组成员时，用 `useCallback` 包裹以避免每次渲染都重复触发 effect。

## useEffect 中如何使用 async/await

`useEffect` 的回调函数**不能直接写成 `async`**，因为 `async` 函数返回的是 Promise，而 `useEffect` 期望返回的是一个清理函数（或 `undefined`）。
**正确写法是在内部定义并立即调用一个 async 函数：**

```jsx
useEffect(() => {
  let ignore = false;
  async function fetchData() {
    const res = await fetch("/api/data");
    const json = await res.json();
    if (!ignore) setData(json);
  }
  fetchData();
  return () => {
    ignore = true;
  };
}, []);
```

## react hooks 的原理是什么

React Hooks 底层是基于**单向链表（Linked List）**实现的，挂载在对应组件 Fiber 节点的 `memoizedState` 属性上：

- **首次渲染（Mount）**：每调用一次 Hook，就会创建一个 Hook 对象（包含 `memoizedState`、`queue`、`next` 指针）并按调用顺序追加到链表末尾。
- **更新渲染（Update）**：按照完全相同的顺序遍历该链表，依次取出对应的 Hook 对象，读取或更新其状态。
- 这就是为什么 Hooks 必须保证在每次渲染中调用顺序完全一致。

## redux 解决什么问题，还有什么其他方案

**解决的问题**：解决大型单页应用中**跨层级、多组件共享复杂状态**导致的 props 层层透传（Props Drilling）和状态变更难以追踪/调试的问题，提供可预测的单向数据流。
**其他方案：**

- **Zustand**：轻量、无样板代码、基于 Hooks，目前 React 生态最受欢迎的现代方案。
- **Jotai / Recoil**：原子化状态管理，适合细粒度依赖和派生状态。
- **MobX**：基于响应式编程（Proxy），写法更接近面向对象。
- **TanStack Query (React Query) / SWR**：专门用于管理**服务端异步状态**（缓存、轮询、去重），在现代项目中替代了原本放在 Redux 里的大量接口数据。

## 为什么不能在表达式里面定义 react hooks

准确来说，是**不能在条件语句（`if`）、循环（`for`）或嵌套函数中调用 Hooks**，必须在组件顶层调用。
**原因**：React 底层是通过**调用顺序**来将每个 Hook 与 Fiber 节点上的状态链表节点一一对应的。如果在条件或循环中调用，会导致不同渲染周期中 Hook 的执行次数或顺序发生变化，从而引发链表指针错位，导致状态读取混乱甚至程序崩溃。

## redux 和 mobx 有什么不同

- **编程范式**：Redux 偏向**函数式编程**，强调不可变数据（Immutable）和纯函数（Reducer）；MobX 偏向**面向对象与响应式编程**，允许直接修改可变数据（Mutable）。
- **状态管理方式**：Redux 推崇单一 Store；MobX 通常按业务拆分为多个 Store。
- **更新机制**：Redux 需要手动 `dispatch` action 触发更新，数据流清晰可追踪；MobX 通过 Proxy 自动追踪依赖，修改属性自动精准更新对应视图。
- **上手与样板代码**：MobX 样板代码少、上手快；Redux（尤其是传统写法）样板代码较多，但配合 RTK 后大幅简化，且在大型团队中更易规范和调试。

## 关于 React hooks 的 caputre value，以下输出多少

_(注：原题未附带代码，以下为该考点最经典的面试例题及解析)_

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  const handleClick = () => {
    setTimeout(() => {
      alert(count); // 点击按钮后 3 秒内再连续点击 +1 三次
    }, 3000);
  };
  return (
    <div>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={handleClick}>Alert</button>
    </div>
  );
}
```

**输出与解析**：弹窗输出的是 **点击 Alert 按钮那一刻的 `count` 值（例如 `0`）**，而不是 3 秒后的 `3`。
因为函数组件每次渲染都有自己独立的闭包作用域，事件处理函数会“捕获（Capture）”当次渲染时的 `count` 值，不会随后续渲染而改变。如需获取最新值，需使用 `useRef`。

## 在 React 项目中 immutable 是优化性能的

是的，其核心机制在于**配合浅比较（Shallow Comparison）**：

- React 的 `React.memo`、`PureComponent` 以及 `useEffect` 依赖对比，默认都只比较对象的**引用地址**。
- 如果数据是不可变的，修改数据时一定会产生一个新的引用地址，未修改的数据则通过**结构共享**保持原引用地址不变。
- 这样组件只需做 $O(1)$ 复杂度的引用比对，就能精准判断是否需要重新渲染，既避免了昂贵的深比较，又防止了因直接修改原对象导致的视图不更新 bug。

## 在 redux 中如何发送请求

Redux 本身只支持同步的纯对象 action，发送异步请求需要借助中间件：

1. **Redux Toolkit (`createAsyncThunk`) / `redux-thunk`**（最常用）：定义一个异步 thunk 函数，在内部使用 `fetch`/`axios` 发请求，并根据 `pending`、`fulfilled`、`rejected` 状态自动派发对应 action 更新 store。
2. **RTK Query**：Redux 官方内置的数据请求与缓存方案，无需手写 thunk 和 reducer。
3. **`redux-saga`**：通过监听特定 action，在 Generator 函数中用 `call` 发请求、`put` 派发结果。

## 在 redux 中如何写一个记录状态变更的日志插件

利用 Redux 中间件的标准三层柯里化结构 `store => next => action => {}`：

```js
const loggerMiddleware = (store) => (next) => (action) => {
  console.group(action.type);
  console.log("prev state:", store.getState());
  console.log("action:", action);
  const result = next(action); // 将 action 交给下一个中间件或 reducer
  console.log("next state:", store.getState());
  console.groupEnd();
  return result;
};
```

## React 在 setState 时发生了什么

1. **创建 Update 对象**：将新的状态或更新函数封装成一个 `Update` 对象，挂载到当前组件对应 Fiber 节点的更新队列（`updateQueue`）中。
2. **标记优先级与调度**：根据触发场景计算更新的优先级（Lane），并向上标记父级 Fiber 链有待更新的任务，通知调度器（Scheduler）安排渲染。
3. **Render 阶段（协调）**：从根节点开始构建新的 Fiber 树（WorkInProgress），计算最新 state，执行组件函数/render 生成新虚拟 DOM，并与旧 Fiber 树进行 Diff，给需要变更的节点打上副作用标记（Flags）。
4. **Commit 阶段（提交）**：同步执行 DOM 的增删改操作，更新 `ref`，随后依次执行 `useLayoutEffect`（同步）和 `useEffect`（异步）。

## 如何设计一个UI组件库

1. **架构与规范**：采用 Monorepo（pnpm workspace）管理多包；统一使用 TypeScript 保证类型安全；制定设计规范（Design Tokens：色彩、间距、字号、暗黑模式）。
2. **组件设计原则**：高内聚低耦合、单一职责；同时支持受控与非受控模式；合理设计 `props` API 和插槽；透传原生属性与 `ref`（`forwardRef`）；兼顾无障碍访问（a11y / ARIA）。
3. **样式方案**：支持按需加载、CSS 变量主题定制、避免样式污染（BEM 命名或 CSS Modules）。
4. **工程化与质量**：支持 ESM/CJS 双模块打包及 Tree Shaking；编写单元测试（Vitest/Jest + React Testing Library）；使用 Storybook 或 Dumi 搭建交互式文档站；接入 CI/CD 自动发包。

## React 中的 dom diff 算法如何从 $O(n^3)$ 优化到 $O(n)$ 的

传统树对比算法需要跨层级两两比较并计算最小编辑距离，时间复杂度高达 $O(n^3)$。React 基于前端 UI 的实际特点做了**三个启发式假设**，将其降至 $O(n)$：

1. **同层比较（Tree Diff）**：Web UI 中跨层级移动 DOM 的操作极少，因此只对同一层级的节点进行对比，只需遍历一次树。
2. **类型不同直接替换（Component Diff）**：两个不同类型的元素会产生不同的树，直接销毁旧树、新建新树，不再深入对比子节点。
3. **通过 `key` 标识列表元素（Element Diff）**：同级列表节点通过唯一 `key` 建立哈希映射，实现 $O(1)$ 查找复用，避免双层循环比对。

## 在 React 应用中如何排查性能问题

1. **React Developer Tools Profiler**：录制交互过程，通过火焰图（Flamegraph）和排名图（Ranked）定位耗时最长的组件，并开启“Highlight updates when components render”查看哪些组件发生了多余的重渲染及重渲染原因。
2. **Chrome DevTools Performance**：录制主线程火焰图，分析是否存在 Long Tasks（长任务）、频繁的重排重绘（Layout Thrashing）或 JS 执行瓶颈。
3. **Chrome Memory 面板**：排查内存泄漏（如未清理的定时器、事件监听）。
4. **Lighthouse / Web Vitals**：检测首屏加载指标（LCP、FID/INP、CLS）及打包体积（配合 `webpack-bundle-analyzer`）。

## React 17.0 有什么变化

React 17 是一个“垫脚石”版本，核心目标是**让未来逐步升级 React 变得更容易**，没有引入面向开发者的重大新特性：

1. **事件委托变更**：事件不再委托到 `document`，而是委托到 React 渲染的**根节点（root container）**，方便同一页面共存多个版本的 React。
2. **全新的 JSX 转换**：不再需要在每个使用 JSX 的文件顶部显式引入 `import React from 'react'`。
3. **移除事件池（Event Pooling）**：不再复用合成事件对象，异步访问 `e.target` 不再需要调用 `e.persist()`。
4. **副作用清理时机调整**：`useEffect` 的清理函数改为在屏幕更新后异步执行，提升页面切换性能。

## 现代框架如 React、Vue 相比原生开发有什么优势

1. **声明式与数据驱动**：告别繁琐易错的手动 DOM 查询与操作，只需关注数据状态，大幅提升开发效率和可维护性。
2. **组件化开发**：将 UI、逻辑和样式高内聚封装，极易复用和团队协作。
3. **性能下限保障**：虚拟 DOM / 细粒度响应式更新自动优化 DOM 操作。
4. **成熟的生态与工程化**：配套路由、状态管理、SSR、TypeScript 支持、热更新和调试工具，适合构建大型复杂应用。

## React/Vue 中的 router 实现原理如何

单页应用（SPA）路由的核心原理是：**改变浏览器 URL 但不触发页面重新加载，监听 URL 变化并动态渲染对应的视图组件**。

- **Hash 模式**：修改 `location.hash`，监听 `hashchange` 事件。
- **History 模式**：调用 `history.pushState` / `replaceState` 修改路径，监听 `popstate` 事件（处理浏览器前进后退），并拦截 `<Link>` / `<router-link>` 的点击事件阻止默认跳转。

## 在 SSR 项目中如何判断当前环境时服务器端还是浏览器端

最通用、可靠的方式是判断全局对象 `window`（或 `document`）是否存在：

```js
const isBrowser = typeof window !== "undefined";
const isServer = typeof window === "undefined";
```

## React.setState 是同步还是异步的

- **本质上**：`setState` 本身是一个同步执行的普通函数，并不涉及真正的异步 I/O，所谓的“异步”是指 React 为了性能进行的**批量更新（Batching）**，不会在调用后立即同步更新 `this.state` 和 DOM。
- **React 18 之前**：在 React 合成事件和生命周期中表现为**异步**（批处理）；在 `setTimeout`、原生 DOM 事件中表现为**同步**。
- **React 18 及之后**：全面启用**自动批处理（Automatic Batching）**，在所有场景下默认都表现为**异步**（如需强制同步更新，可使用 `ReactDOM.flushSync`）。

## 什么是服务器渲染 (SSR)

**SSR（Server-Side Rendering）**是指在服务端将前端组件（如 React/Vue）直接渲染成完整的 HTML 字符串，再发送给浏览器直接展示，随后浏览器加载 JS 进行“水合（Hydration）”以接管交互。

- **优点**：首屏加载速度（FCP/LCP）更快；对搜索引擎爬虫友好（利于 SEO）。
- **缺点**：增加服务器 CPU 负载；开发复杂度提高（需处理同构代码、服务端无浏览器 API 等问题）。

## 在 React 中如何实现代码分割 (code splitting)

1. **动态 `import()`**：打包工具（Webpack/Vite）遇到 `import('./math')` 会自动将其拆分为独立 chunk 按需加载。
2. **组件级/路由级懒加载**：使用 `React.lazy` 配合 `Suspense`：

```jsx
import React, { Suspense, lazy } from "react";
const OtherComponent = lazy(() => import("./OtherComponent"));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <OtherComponent />
    </Suspense>
  );
}
```

## 在 React 中如何做好性能优化

_(与前文“React 性能优化的手段”一致，核心归纳为四大维度)_：

1. **渲染优化**：`React.memo`、`useMemo`、`useCallback`、状态就近下放、合理拆分 Context、避免多余重渲染。
2. **大数据渲染优化**：虚拟列表（`react-window`）、分页、防抖节流。
3. **加载优化**：路由与组件懒加载（`React.lazy`）、代码分割、Tree Shaking、SSR/SSG。
4. **交互响应优化**：利用 React 18 的 `useTransition` / `useDeferredValue` 降低非紧急渲染优先级。

## 在 React 中发现状态更新时卡顿，此时应该如何定位及优化

**定位步骤：**

1. 打开 **React DevTools Profiler** 录制卡顿操作，查看火焰图中耗时最长的组件，确认是“单个组件计算慢”还是“大量无关组件跟着重渲染”。
2. 打开 **Chrome Performance** 面板，检查是否存在 JS 长任务、频繁布局抖动或大量 DOM 节点。

**针对性优化：**

- **大量无关组件重渲染**：使用 `React.memo`、状态下放、拆分 Context 或 `children` 提升。
- **昂贵的同步计算**：用 `useMemo` 缓存计算结果，或移入 Web Worker。
- **渲染大量 DOM 节点**：改用虚拟列表。
- **高频输入导致列表过滤卡顿**：使用防抖（Debounce）或 React 18 的 `useDeferredValue` / `useTransition`。

## 当多次重复点击按钮时，以下三个 Heading 是如何渲染的

_(注：原题未附带代码，该题通常考察 `React.memo` 配合不同 props 传递方式时的渲染行为)_
典型场景对比：

- **Heading 1（未用 `React.memo`）**：父组件每次点击更新状态时，**都会重新渲染**。
- **Heading 2（用了 `React.memo`，传入原始类型 prop 或 `useCallback` 稳定的函数）**：只要传入的 prop 值不变，**不会重新渲染**。
- **Heading 3（用了 `React.memo`，但传入了内联对象 `style={{}}` 或未缓存的内联箭头函数 `() => {}`）**：由于每次渲染都生成了新引用，浅比较不相等，**仍会重新渲染**。

## Javascript 数组中有那些方法可以改变自身，那些不可以

- **会改变原数组（变异方法）**：`push`、`pop`、`shift`、`unshift`、`splice`、`sort`、`reverse`、`fill`、`copyWithin`。
- **不会改变原数组（非变异方法，返回新数组或值）**：`map`、`filter`、`slice`、`concat`、`reduce`、`reduceRight`、`flat`、`flatMap`、`join`、`find`、`findIndex`、`includes`、`indexOf`、`some`、`every`，以及 ES2023 新增的不可变版本 `toSorted`、`toReversed`、`toSpliced`、`with`。

## 关于 setState 以下代码的输出

_(注：原题未附带代码，以下为最经典的类组件 `setState` 批处理面试题及解析)_

```js
// 假设初始 state: { count: 0 }
handleClick = () => {
  this.setState({ count: this.state.count + 1 });
  console.log(this.state.count); // 输出 0（异步批处理，未立即更新）
  this.setState({ count: this.state.count + 1 });
  console.log(this.state.count); // 输出 0（同上，且两次对象更新会合并，最终 count 变为 1）

  setTimeout(() => {
    this.setState({ count: this.state.count + 1 });
    console.log(this.state.count); // React 17 输出 2（同步）；React 18 输出 1（自动批处理）
  }, 0);
};
```

## React 中什么是合成事件

**合成事件（SyntheticEvent）**是 React 模拟浏览器原生事件行为的跨浏览器包装器。它拥有与原生事件相同的接口（如 `stopPropagation()`、`preventDefault()`），但抹平了不同浏览器之间的兼容性差异。所有合成事件统一通过**事件委托**机制绑定在 React 应用的根节点（React 17+）上，以节省内存并配合 React 的调度与批处理系统。

## 前端项目中有哪些副作用

在函数式编程和 React 语境下，**副作用（Side Effects）**是指函数在计算返回值之外，对外部环境产生影响或依赖外部不可控状态的操作。常见包括：

- 发起网络请求（AJAX / Fetch）
- 直接操作真实 DOM（如修改 `document.title`、手动绑定事件）
- 读写浏览器存储（`localStorage`、`sessionStorage`、`cookie`）
- 设置定时器（`setTimeout`、`setInterval`）
- 订阅外部数据源（WebSocket、EventBus）
- 打印日志（`console.log`）

## React/Vue 中受控组件与不受控组件的区别

- **受控组件**：表单元素的值由框架的状态（React `state` / Vue `v-model` 绑定的响应式数据）完全接管，用户的每次输入都会触发状态更新，状态是唯一数据源。
- **非受控组件**：表单元素的值由原生 DOM 自身维护，框架不实时干预，仅在需要时（如表单提交）通过 `ref` 直接读取 DOM 节点的 `.value`。

## React 中监听 input 的 onChange 事件的原生事件是什么

React 的 `<input onChange={...} />` 并不是简单对应原生的 `change` 事件（原生 `change` 只在失焦时触发）。在现代浏览器中，React 底层主要监听的是原生的 **`input`** 事件（同时为了兼容不同表单控件如 checkbox/radio 及旧浏览器，还会结合 `change`、`click`、`keydown` 等事件进行统一合成），从而实现输入时实时触发。

## 在 React hooks 中如何模拟 forceUpdate

使用 `useReducer` 或 `useState` 触发一个必定产生新值的状态更新：

```jsx
// 推荐写法（最简洁）
const [, forceUpdate] = useReducer((x) => x + 1, 0);

// 或使用 useState
const [, setTick] = useState({});
const forceUpdate = () => setTick({});
```

## React/Vue 中兄弟组件如何进行通信

1. **状态提升**：将共享状态和修改方法提升到共同的父组件中，通过 `props` 和回调函数（React）或 `props` 和 `$emit`（Vue）通信。
2. **上下文注入**：React 使用 `Context`；Vue 使用 `provide / inject`。
3. **全局状态管理**：React 使用 Redux / Zustand；Vue 使用 Pinia / Vuex。
4. **事件总线（EventBus）**：使用 `mitt` 等发布订阅库（中大型项目慎用，不易维护）。

## React.memo 中是如何实现性能优化的

`React.memo` 是一个高阶组件，它包裹函数组件后，在组件即将重新渲染时，会对**新旧 `props` 进行浅比较（`Object.is` 对比每个属性）**：

- 如果所有 prop 都相同，React 会**直接跳过该组件的重新渲染**，复用上一次的渲染结果。
- 也可以传入第二个参数 `arePropsEqual(prevProps, nextProps)` 来自定义比较逻辑。

## immer 的原理是什么，为什么它的性能更高

**原理**：Immer 基于 ES6 的 **`Proxy`** 实现了**写时拷贝（Copy-on-Write）**机制。

- 当你在 `produce(baseState, draft => { ... })` 中修改 `draft` 时，Proxy 会拦截写操作，只对**被修改路径上的节点**创建浅拷贝，而**未修改的分支则直接复用原对象引用（结构共享）**。
  **为什么性能高**：相比深拷贝（`JSON.parse(JSON.stringify)` 或 `cloneDeep`），它避免了复制大量未变动的数据，大幅降低了 CPU 和内存开销，同时保证了数据的不可变性。

## React.useMemo 与 React.useCallback 是如何进行性能优化的

两者都是通过**记忆化（Memoization）**缓存上一次的结果，仅在依赖数组变化时才重新计算：

- **`useMemo`**：缓存**计算结果（值）**。避免在每次渲染时重复执行昂贵的计算；同时保持对象/数组引用的稳定。
- **`useCallback`**：缓存**函数实例本身**（等价于 `useMemo(() => fn, deps)`）。
- 它们配合 `React.memo` 子组件或 `useEffect` 依赖项使用时，可以防止因引用地址变化导致的无效重渲染或副作用重复执行。

## 同一页面三个组件请求同一个 API 发送了三次请求，如何优化

1. **使用请求管理库（最推荐）**：使用 **TanStack Query (React Query)** 或 **SWR**，它们内置了**请求去重（Deduplication）**和缓存机制，同一时间发起相同 key 的请求会自动合并为一次。
2. **状态提升**：将请求逻辑提升到三个组件的共同父组件中，请求一次后通过 `props` 或 `Context` 分发给子组件。
3. **存入全局 Store**：在 Redux / Zustand 中发起请求并缓存结果，组件判断已有数据或正在请求中则不再重复发起。
4. **封装请求层去重**：在 Axios 拦截器中维护一个 `pendingRequests` Map，若相同请求正在进行中，直接返回同一个 Promise 实例。

## 如何优化 React 项目的性能

_(综合工程化与运行时层面)_：

- **运行时渲染**：合理使用 `React.memo`、`useMemo`、`useCallback`、状态下放、虚拟列表、React 18 并发特性（`useTransition`）。
- **网络与加载**：路由与组件懒加载（`React.lazy`）、接口缓存与去重、图片懒加载与格式优化（WebP）、开启 Gzip/Brotli。
- **构建产物**：代码分割、Tree Shaking、移除未使用的依赖、生产环境构建。

## useLayoutEffect 和 useEffect 有什么区别

核心区别在于**执行时机**：

- **`useEffect`**：在浏览器**完成 DOM 绘制（Paint）之后异步执行**。不会阻塞浏览器渲染，适用于绝大多数副作用（发请求、事件订阅、日志上报）。
- **`useLayoutEffect`**：在 React 完成 DOM 更新后、**浏览器绘制之前同步执行**。它会阻塞页面绘制，适用于需要读取 DOM 布局信息（如宽高、位置）并立即同步修改样式以**避免页面闪烁**的场景。

## 在 React Hooks 中实现 usePreviouseValue 取上次渲染的值

利用 `useRef` 保存值，并在 `useEffect`（渲染完成后执行）中更新它：

```jsx
import { useRef, useEffect } from "react";

function usePreviousValue(value) {
  const ref = useRef(undefined);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current; // 返回的是本次渲染更新前的旧值
}
```

## 在虚拟 DOM 中进行 diff 算法时，介绍当根据 key 对数组进行重用时的算法

以 **React 的单端 Diff 算法**为例（Vue 3 采用的是双端预处理 + 最长递增子序列）：

1. **第一轮遍历**：同时遍历新旧列表，逐个比对 `key`。如果 `key` 相同则复用节点继续；一旦遇到 `key` 不同的节点，立即跳出第一轮循环。
2. **第二轮遍历**：
   - 若新列表已遍历完，直接删除旧列表剩余节点。
   - 若旧列表已遍历完，直接创建新列表剩余节点。
   - 若两者均有剩余，将旧列表剩余节点以 `key -> Fiber` 存入一个 **Map** 中。
3. **移动判断**：遍历新列表剩余节点，在 Map 中查找可复用的旧节点。React 维护一个 `lastPlacedIndex`（记录已复用节点在旧列表中的最大索引）：
   - 如果复用节点的旧索引 `< lastPlacedIndex`，说明它需要**向右移动**；
   - 如果旧索引 `>= lastPlacedIndex`，则无需移动，并更新 `lastPlacedIndex`。
4. 最后删除 Map 中未被复用的旧节点。

## 在 react 中，以下父子组件的 useEffect/useLayoutEffect 顺序如何

_(注：原题未附带代码，以下为标准父子组件嵌套的执行顺序规律)_
**核心规律：先子后父，先 `useLayoutEffect` 后 `useEffect`。**

- **首次挂载时**：
  1. 父组件 render -> 子组件 render
  2. 子组件 `useLayoutEffect` -> 父组件 `useLayoutEffect`
  3. 浏览器绘制
  4. 子组件 `useEffect` -> 父组件 `useEffect`
- **卸载/清理时**：同样遵循先执行清理函数再执行新副作用，且子组件先于父组件完成。

## React18 有哪些新特性

1. **并发渲染（Concurrent Rendering）**：底层架构正式启用并发模式，允许渲染过程被中断、暂停和恢复。
2. **自动批处理（Automatic Batching）**：将 `setTimeout`、Promise、原生事件中的多次状态更新也自动合并为一次渲染。
3. **Transitions API**：新增 `useTransition` 和 `startTransition`，用于区分紧急更新（如输入）和过渡更新（如大列表筛选）。
4. **`useDeferredValue`**：延迟更新某个非紧急的值，保持界面响应流畅。
5. **全新流式 SSR 架构**：支持 `<Suspense>` 配合 `renderToPipeableStream` 实现流式 HTML 传输和选择性水合（Selective Hydration）。
6. **新 Hooks**：`useId`（生成服务端客户端一致的唯一 ID）、`useSyncExternalStore`（供外部状态库安全接入并发模式）、`useInsertionEffect`（供 CSS-in-JS 库注入样式）。

## React19 有哪些新特性

1. **Actions 与表单增强**：支持在 `startTransition` 中使用异步函数（Actions），自动管理 pending 状态、错误处理和乐观更新；`<form action={fn}>` 原生支持异步提交。
2. **新增实用 Hooks**：
   - `useActionState`：简化表单/异步 Action 的状态、结果和 pending 管理。
   - `useFormStatus`：在子组件中直接读取父级 `<form>` 的提交状态，无需层层传参。
   - `useOptimistic`：轻松实现乐观 UI 更新（先展示成功状态，失败自动回滚）。
3. **全新 API `use`**：可在条件语句或循环中直接读取 Promise（配合 Suspense）或 Context。
4. **简化 Ref 传递**：函数组件可以直接将 `ref` 作为普通 prop 接收，不再强制需要 `forwardRef`。
5. **原生支持文档元数据与资源预加载**：可在组件内直接渲染 `<title>`、`<meta>`、`<link>`，自动提升到 `<head>` 中。
6. **React Server Components (RSC) 正式稳定**：支持服务端组件与 Server Actions。
7. **React Compiler（配套编译器）**：自动进行细粒度记忆化优化，大幅减少手动编写 `useMemo`、`useCallback` 和 `React.memo` 的需求。
