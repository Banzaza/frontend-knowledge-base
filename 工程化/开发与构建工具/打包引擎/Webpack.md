# Webpack

## 说说你对webpack的理解？解决了什么问题？

**理解：**
Webpack 是一个用于现代 JavaScript 应用程序的**静态模块打包工具（Static Module Bundler）**。当 Webpack 处理应用程序时，它会在内部从一个或多个入口点（Entry）构建一个**依赖图（Dependency Graph）**，然后将项目中所需的每一个模块组合成一个或多个 **Bundles**（静态资源文件）输出。

**解决的核心问题：**

1. **模块化支持与依赖管理**：解决了早期浏览器不支持 ES Modules / CommonJS 等模块化规范的问题，能够自动分析并处理错综复杂的模块依赖关系。
2. **资源统一处理**：前端不仅有 JS，还有 CSS、Less/Sass、图片、字体、TypeScript、Vue/React 单文件组件等。Webpack 通过“一切皆模块”的理念，配合 Loader 将非 JS 资源转换为浏览器可识别的格式。
3. **代码兼容与转换**：通过 Babel 等工具将 ES6+、TS、JSX 语法编译为低版本浏览器兼容的 ES5 代码。
4. **工程化与性能优化**：提供代码压缩、Tree Shaking（摇树优化）、Code Splitting（代码分割）、资源哈希缓存、开发服务器与热更新（HMR）等能力，极大提升开发效率与线上性能。

---

## 说说webpack的构建流程?

Webpack 的运行流程是一个串行的过程，从启动到结束主要经历以下核心阶段：

1. **初始化参数**：从配置文件（如 `webpack.config.js`）和 Shell 语句中读取并合并参数，得出最终的配置对象。
2. **开始编译**：用上一步得到的参数初始化 `Compiler` 对象，加载所有配置的插件（Plugins），执行对象的 `run` 方法开始执行编译。
3. **确定入口**：根据配置中的 `entry` 找出所有的入口文件。
4. **编译模块（Make 阶段）**：从入口文件出发，调用所有配置的 `Loader` 对模块进行翻译，再通过 AST（抽象语法树）找出该模块依赖的模块，再递归本步骤直到所有入口依赖的文件都经过了本步骤的处理。
5. **完成模块编译**：在经过第 4 步使用 Loader 翻译完所有模块后，得到了每个模块被翻译后的最终内容以及它们之间的**依赖关系图（Module Graph）**。
6. **输出资源（Seal 阶段）**：根据入口和模块之间的依赖关系，组装成一个个包含多个模块的 `Chunk`，再把每个 `Chunk` 转换成一个单独的文件加入到输出列表（这步是可以修改输出内容的最后机会）。
7. **输出完成（Emit 阶段）**：在确定好输出内容后，根据配置确定输出的路径和文件名，把文件内容写入到文件系统。

> 整个过程中，Webpack 会在特定的时间点广播出特定的事件（基于 `Tapable`），插件在监听到感兴趣的事件后会执行特定的逻辑。

---

## 说说webpack中常见的Loader？解决了什么问题？

Loader 本质上是一个函数，用于对模块的源代码进行转换。常见 Loader 如下：

- **样式处理**：
  - `style-loader`：将 CSS 代码通过 `<style>` 标签动态插入到 DOM 中。
  - `css-loader`：解析 CSS 文件中的 `@import` 和 `url()`，将其转化为 JS 模块。
  - `less-loader` / `sass-loader`：将 Less / Sass 预处理器语法编译为标准 CSS。
  - `postcss-loader`：配合 `autoprefixer` 等插件自动为 CSS 属性添加浏览器厂商前缀，解决兼容性问题。
- **脚本与框架处理**：
  - `babel-loader`：将 ES6+ / JSX 代码转换为向后兼容的 ES5 代码。
  - `ts-loader`：将 TypeScript 转换为 JavaScript 并进行类型检查。
  - `vue-loader`：解析和转换 `.vue` 单文件组件（提取 `<template>`、`<script>`、`<style>`）。
- **文件与静态资源处理（Webpack 5 已内置 Asset Modules 替代）**：
  - `file-loader`：将文件输出到指定文件夹，并在代码中返回相对 URL。
  - `url-loader`：类似 `file-loader`，但在文件大小低于阈值时可将其转为 Base64 DataURL 内联到代码中，减少 HTTP 请求。
  - `raw-loader`：将文件原始内容（UTF-8 字符串）直接加载到代码中。

---

## 说说webpack中常见的Plugin？解决了什么问题？

Plugin（插件）用于扩展 Webpack 的功能，可以在构建生命周期的各个阶段执行更广泛的任务（如打包优化、资源管理、环境变量注入等）。常见 Plugin 如下：

- `HtmlWebpackPlugin`：自动生成 HTML 文件，并将打包生成的 JS/CSS 资源自动注入到 HTML 中。
- `MiniCssExtractPlugin`：将 CSS 从 JS Bundle 中提取为独立的 `.css` 文件，支持按需加载和浏览器并行下载。
- `CssMinimizerWebpackPlugin`：用于优化和压缩提取出来的 CSS 代码。
- `TerserWebpackPlugin`：压缩、混淆 JS 代码（Webpack 5 生产环境默认内置）。
- `CleanWebpackPlugin`：每次构建前自动清理输出目录（`dist`）中的旧文件（Webpack 5 可直接配置 `output.clean: true`）。
- `DefinePlugin`：Webpack 内置插件，允许在编译时创建全局常量（如 `process.env.NODE_ENV`）。
- `HotModuleReplacementPlugin`：开启模块热替换（HMR），无需刷新页面即可更新模块。
- `BundleAnalyzerPlugin`：生成可视化交互式树状图，用于分析打包后各个模块的体积占比。
- `CompressionWebpackPlugin`：在构建时提前生成 `.gz` 或 `.br` 压缩文件，配合服务端开启 Gzip/Brotli 压缩。

---

## 说说Loader和Plugin的区别？编写Loader，Plugin的思路？

### 区别

| 维度         | Loader（加载器）                                                            | Plugin（插件）                                                              |
| :----------- | :-------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| **本质**     | 一个导出为函数的 JS 模块                                                    | 一个包含 `apply` 方法的 JS 类/对象                                          |
| **职责**     | **文件转换器**，将非 JS 文件（如 CSS、TS、图片）转换为 Webpack 可识别的模块 | **功能扩展器**，监听 Webpack 生命周期钩子，解决 Loader 无法实现的工程化问题 |
| **执行时机** | 运行在打包文件之前（模块编译阶段），按配置顺序从右到左/从下到上链式执行     | 贯穿整个 Webpack 构建生命周期，通过 `Tapable` 事件机制触发                  |

### 编写 Loader 的思路

1. **单一职责**：每个 Loader 只做一件事，便于链式组合。
2. **输入输出**：接收上一个 Loader 处理后的源码字符串（`source`）和 `sourceMap`，返回处理后的字符串或 Buffer。
3. **异步处理**：如果有异步操作，通过 `const callback = this.async()` 获取回调函数并调用 `callback(null, result)`。
4. **获取配置**：使用 `this.getOptions()` 获取用户在 `webpack.config.js` 中传入的参数。

```javascript
// 简单示例：将源码中的特定占位符替换
module.exports = function (source) {
  const options = this.getOptions();
  return source.replace(/__VERSION__/g, options.version || "1.0.0");
};
```

### 编写 Plugin 的思路

1. **定义类与 `apply` 方法**：Plugin 必须是一个带有 `apply(compiler)` 方法的类。
2. **挂载钩子**：在 `apply` 中通过 `compiler.hooks.<hookName>.tap`（同步）或 `tapAsync` / `tapPromise`（异步）订阅 Webpack 生命周期事件。
3. **操作资源**：通过回调函数提供的 `compilation` 对象访问和修改模块、Chunk 或即将输出的静态资源（`compilation.assets`）。

```javascript
// 简单示例：在输出目录生成一个文件清单 filelist.md
class FileListPlugin {
  apply(compiler) {
    compiler.hooks.emit.tapAsync("FileListPlugin", (compilation, callback) => {
      const fileList = Object.keys(compilation.assets)
        .map((name) => `- ${name}`)
        .join("\n");
      compilation.assets["filelist.md"] = {
        source: () => fileList,
        size: () => fileList.length,
      };
      callback();
    });
  }
}
module.exports = FileListPlugin;
```

---

## 说说webpack的热更新是如何做到的？原理是什么？

**热更新（HMR，Hot Module Replacement）** 能够在应用运行过程中，替换、添加或删除模块，而**无需重新加载整个页面**，从而保留当前应用状态。

**核心原理与流程：**

1. **启动监听与建立通信**：启动 `webpack-dev-server` 时，会在服务端和浏览器客户端之间建立一个 **WebSocket** 长连接；同时 Webpack 以 `watch` 模式监听本地文件变化。
2. **文件修改与重新编译**：当本地代码发生变化时，Webpack 监听到变动并触发重新编译，将编译后的新代码保存在内存中（`memory-fs`），并生成本次编译的 `hash` 值，以及描述变更内容的两个文件：
   - `manifest`（`[hash].hot-update.json`）：记录哪些模块发生了变化。
   - `update chunk`（`[chunk].[hash].hot-update.js`）：包含变更后的最新模块代码。
3. **服务端推送消息**：`webpack-dev-server` 通过 WebSocket 向浏览器发送 `hash` 和 `ok` 事件，通知客户端有新版本。
4. **客户端拉取更新**：浏览器端的 `HMR Runtime` 收到通知后，通过 AJAX 请求 `hot-update.json` 获取变更模块列表，再通过 **JSONP** 动态创建 `<script>` 标签拉取对应的 `hot-update.js` 代码。
5. **模块替换与回退**：`HMR Runtime` 将新模块代码替换掉旧模块，并向上冒泡查找 `module.hot.accept` 回调来执行局部更新（如重新渲染组件）。如果模块没有处理热更新的逻辑，则会降级回退为整页刷新（Live Reload）。

---

## 说说webpack proxy工作原理？为什么能解决跨域?

**工作原理：**
`webpack-dev-server` 底层集成了 `http-proxy-middleware` 中间件。当配置了 `devServer.proxy` 后：

1. 浏览器向本地开发服务器（如 `http://localhost:8080/api/user`）发起请求，由于同源，浏览器不会拦截。
2. `webpack-dev-server` 接收到匹配代理规则的请求后，由 Node.js 中间件将其转发给目标后端服务器（如 `http://api.example.com/api/user`）。
3. 目标服务器返回响应给 Node.js 中间件，中间件再将响应原封不动地返回给浏览器。

**为什么能解决跨域？**

- **同源策略（CORS）是浏览器的安全限制**，只存在于浏览器向服务器发起请求时。
- **服务器与服务器之间（Node.js 代理服务器 -> 目标后端服务器）的 HTTP 通信不存在跨域限制**。
- 因此，通过本地 Node 服务做“中间人”转发请求，就能绕过浏览器的同源策略限制。（注：该方案仅适用于**开发环境**，生产环境通常需要 Nginx 反向代理或后端配置 CORS）。

---

## 说说如何借助webpack来优化前端性能？

借助 Webpack 优化前端性能（主要是**加载性能**和**运行性能**）的常见手段包括：

1. **压缩代码**：
   - JS 压缩：使用 `TerserWebpackPlugin` 去除空格、注释、混淆变量并移除 `console.log`。
   - CSS 压缩：使用 `CssMinimizerWebpackPlugin`。
   - HTML 压缩：通过 `HtmlWebpackPlugin` 的 `minify` 选项压缩 HTML。
2. **Tree Shaking（摇树优化）**：基于 ES Module 静态分析，移除未被引用或无副作用的死代码（Dead Code）。
3. **Code Splitting（代码分割）与按需加载**：
   - 使用 `optimization.splitChunks` 提取公共代码和第三方库（`node_modules`），避免重复打包。
   - 使用动态导入 `import()` 实现路由懒加载或组件按需加载，减小首屏 JS 体积。
4. **静态资源优化**：
   - 图片压缩（如 `image-webpack-loader`）及小图转 Base64 内联（Webpack 5 `asset` 模块）。
   - 配合 `CompressionWebpackPlugin` 生成 Gzip/Brotli 压缩包。
5. **利用浏览器持久化缓存（Long Term Cache）**：文件名使用 `[contenthash]`，并将 Webpack 的 `runtime` 单独抽离，确保代码未变时缓存不失效。
6. **External 外置依赖与 CDN**：将 React、Vue 等大型基础库通过 `externals` 排除在打包体积外，改用 CDN 引入。

---

## 如何提高webpack的构建速度？

1. **升级版本**：升级 Webpack（如 Webpack 5）、Node.js 和包管理器，新版本通常有显著的底层性能优化。
2. **开启持久化缓存**：Webpack 5 内置 `cache: { type: 'filesystem' }`，二次构建速度可提升 80% 以上。
3. **缩小文件搜索与处理范围**：
   - 在 Loader 中合理配置 `include` 和 `exclude`（如排除 `node_modules`）。
   - 优化 `resolve.extensions`（减少后缀尝试次数，高频后缀放前面）和 `resolve.modules`（指定 `node_modules` 绝对路径）。
4. **多进程并行构建**：使用 `thread-loader` 将耗时的 Loader（如 `babel-loader`）放到 Worker 池中并行执行；压缩阶段开启 `TerserPlugin` 的 `parallel: true`。
5. **合理使用 SourceMap**：开发环境使用 `eval-cheap-module-source-map`（构建快且能定位行号），生产环境视情况关闭或使用 `hidden-source-map`。
6. **使用更快的工具替代**：例如用 `esbuild-loader` 或 `swc-loader` 替代 `babel-loader` 和 `terser-webpack-plugin` 进行代码转译与压缩。
7. **开发环境精简配置**：开发环境关闭代码压缩、Tree Shaking、抽离 CSS 等仅生产环境需要的插件。

---

## 与webpack类似的工具还有哪些？区别？

1. **Vite**：
   - **原理**：开发环境利用浏览器原生 **ES Modules** 按需编译，使用 Go 编写的 **esbuild** 预构建依赖，冷启动极快（毫秒级）；生产环境使用 **Rollup** 打包。
   - **区别**：Webpack 启动前必须全量打包整个依赖图，项目越大越慢；Vite 按需加载，开发体验极佳，但生态和极端复杂场景的定制能力略逊于 Webpack。
2. **Rollup**：
   - **原理**：专注于 ES Module，原生支持 Tree Shaking，生成的代码非常干净、无冗余的运行时包裹代码。
   - **区别**：Rollup 更适合打包 **JavaScript 工具库 / 组件库**；Webpack 更适合打包复杂的 **Web 应用**（支持代码分割、HMR、丰富的非 JS 资源处理）。
3. **Rspack**：
   - **原理**：字节跳动开源的基于 **Rust** 编写的高性能构建工具。
   - **区别**：高度兼容 Webpack 的配置和插件生态，但构建速度比 Webpack 快 5~10 倍，是 Webpack 存量项目平滑迁移的理想选择。
4. **esbuild**：
   - **原理**：基于 Go 语言编写，充分利用多线程并行和原生机器码。
   - **区别**：速度极快（比传统工具快 10~100 倍），但目前插件生态、代码分割和低版本浏览器（如 ES5）降级支持不如 Webpack 完善，常作为底层编译器被 Vite 等工具集成。
5. **Parcel**：
   - **原理**：主打“零配置（Zero Configuration）”，内置多核编译和文件缓存。
   - **区别**：开箱即用，适合中小型项目快速启动，但在大型复杂项目的精细化配置上不如 Webpack 灵活。

---

## webpack 是用来做什么的，原理是什么

- **用来做什么**：Webpack 是一个现代前端的**静态模块打包工具**。它负责将项目中分散的各类模块（JS、TS、CSS、图片、字体等）进行依赖分析、语法转译、代码压缩与优化，最终打包成浏览器可直接运行的静态资源文件（Bundles）。
- **核心原理**：
  1. **依赖图（Dependency Graph）**：从入口文件（Entry）出发，利用解析器（如 `acorn`）将代码解析为 **AST（抽象语法树）**，遍历 AST 提取 `import`/`require` 语句，递归找到所有依赖模块，构建出完整的依赖关系图。
  2. **Loader 转换**：在读取非 JS 模块时，通过配置的 Loader 管道将其转换为标准 JS 代码。
  3. **Tapable 事件流**：Webpack 底层基于 `Tapable`（发布-订阅模式），将整个构建过程划分为多个生命周期钩子，Plugin 通过监听这些钩子介入构建流程。
  4. **Runtime 封装**：将所有模块封装为函数并存入一个模块映射对象中，注入自定义的 `__webpack_require__` 运行时函数，在浏览器中模拟模块化加载机制。

---

## webpack 中的 loader 的作用是什么

Webpack 原生**只能理解 JavaScript 和 JSON 文件**。`Loader` 的核心作用就是**模块转换器（翻译官）**，让 Webpack 能够去处理其他类型的非 JS 文件（如 CSS、Sass、TypeScript、Vue 单文件组件、图片、字体等），并将它们转换为有效的模块，以供应用程序使用并添加到依赖图中。

此外，Loader 支持**链式调用**（从右到左、从下到上依次执行），前一个 Loader 的输出会作为后一个 Loader 的输入，例如：`style-loader` <- `css-loader` <- `less-loader`。

---

## 有没有自己写过一个webpack的loader

> 面试回答建议结合实际业务场景（如：移除生产环境 `console`、自定义 Markdown 转 HTML、给特定代码注入埋点/版权注释等）。以下提供一个标准回答思路与代码示例：

**回答示例：**
写过。在项目中曾为了自动化处理，写过一个用于**自动移除代码中 `console.log`（或替换特定环境变量/自定义注释）**的 Loader（或者写过一个处理自定义 Markdown 文档转 React/Vue 组件的 Loader）。

**实现要点：**

1. Loader 本质是一个导出函数，接收源码 `source`。
2. 不能使用箭头函数（因为需要通过 `this` 访问 Webpack 注入的上下文，如 `this.getOptions()`、`this.async()`）。
3. 复杂语法转换通常借助 `@babel/parser`、`@babel/traverse`、`@babel/generator` 操作 AST，避免正则替换误伤字符串内容。

```javascript
// drop-console-loader.js
module.exports = function (source) {
  // 简单场景可用正则，生产级建议使用 Babel AST 解析
  const result = source.replace(/console\.log\(.*?\);?/g, "");
  return result;
};
```

---

## webpack 中plugin的作用是什么，有没有自己写过

**Plugin 的作用：**
Plugin（插件）用于**扩展 Webpack 的功能**。如果说 Loader 是针对单个文件的转换，那么 Plugin 则是面向整个构建流程的。它通过监听 Webpack 构建生命周期中的事件钩子（Hooks），在合适的时机执行更广泛的任务，例如：打包优化、资源管理、环境变量注入、自动生成 HTML、分析包体积、自动上传静态资源到 CDN 等。

**有没有写过（回答示例）：**
写过。例如在项目中为了方便排查线上版本，写过一个 **BuildInfoPlugin**，在 `emit` 阶段自动生成一个包含 Git Commit Hash 和构建时间的 `version.json` 文件输出到 `dist` 目录；或者写过一个构建完成后自动将静态资源上传至 OSS/CDN 的插件。

```javascript
class VersionPlugin {
  apply(compiler) {
    compiler.hooks.emit.tapAsync("VersionPlugin", (compilation, callback) => {
      const content = JSON.stringify(
        {
          buildTime: new Date().toISOString(),
          version: process.env.npm_package_version || "1.0.0",
        },
        null,
        2,
      );

      compilation.assets["version.json"] = {
        source: () => content,
        size: () => content.length,
      };
      callback();
    });
  }
}
```

---

## 使用 webpack 时如何优化项目体积

1. **开启 Tree Shaking**：使用 ES Module 语法，开启 `mode: 'production'`，并在 `package.json` 中合理配置 `"sideEffects": false`（或排除 CSS 文件），彻底清除无用代码。
2. **代码压缩**：使用 `TerserWebpackPlugin` 压缩 JS、`CssMinimizerWebpackPlugin` 压缩 CSS。
3. **按需引入第三方库**：
   - 如使用 `lodash-es` 替代 `lodash`；
   - 使用 `dayjs` 替代体积庞大的 `moment.js`（或用 `IgnorePlugin` 忽略 `moment` 的多语言包）；
   - 组件库（如 Ant Design / Element Plus）开启按需加载。
4. **路由与组件懒加载**：使用 `import()` 动态导入，避免把所有页面代码都打进首屏主包。
5. **提取公共代码（SplitChunks）**：配置 `optimization.splitChunks` 避免多个 Chunk 重复打包相同的依赖模块。
6. **External 外部扩展**：将体积大且不常变动的基础库（如 React、Vue、ECharts）通过 `externals` 排除，改由 CDN 引入。
7. **图片与静态资源压缩**：使用 `image-webpack-loader` 压缩图片，或转为 WebP 格式。
8. **开启 Gzip / Brotli 压缩**：使用 `CompressionWebpackPlugin` 预生成压缩文件，大幅减小网络传输体积。

---

## webpack 中什么是 HMR，原理是什么

**什么是 HMR：**
HMR（Hot Module Replacement，模块热替换）是 Webpack 提供的核心开发特性。它允许在应用程序运行时，实时替换、添加或删除修改过的模块，而**不需要刷新整个浏览器页面**，从而极大提升开发效率并保留页面的当前状态（如表单输入、弹窗状态）。

**核心原理：**

1. **Webpack 监听编译**：以 `watch` 模式监听文件变化，重新编译并将新代码写入内存。
2. **WebSocket 通信**：`webpack-dev-server` 在浏览器和本地服务之间建立 WebSocket 连接。编译完成后，服务端向浏览器推送新的 `hash` 和更新通知。
3. **拉取更新**：浏览器端的 `HMR Runtime` 收到消息后，通过 AJAX 请求 `[hash].hot-update.json` 获取变更模块清单，再通过 JSONP 请求 `[chunk].[hash].hot-update.js` 获取最新模块代码。
4. **模块热替换**：`HMR Runtime` 根据模块依赖关系替换内存中的旧模块，并触发模块注册的 `module.hot.accept` 回调完成局部更新；若无法热更新，则自动降级为整页刷新。

---

## 使用 webpack 打包时，如何更好地利用 long term cache

**Long Term Cache（持久化缓存）** 的目标是：当业务代码修改重新发布时，**未发生变化的第三方库或公共模块的文件名（Hash）保持不变**，从而继续命中浏览器强缓存，减少用户重复下载。

**最佳实践方案：**

1. **使用 `[contenthash]` 命名文件**：
   - 避免使用 `[hash]`（整个项目共用一个 hash，改一处全失效）和 `[chunkhash]`（同 chunk 内 JS 改动会导致提取的 CSS 缓存也失效）。
   - 推荐使用 `filename: '[name].[contenthash:8].js'`，只有当文件内容真正变化时，hash 才会改变。
2. **抽离 `runtimeChunk`**：
   - 配置 `optimization.runtimeChunk: 'single'`。因为 Webpack 的 runtime 中包含所有 chunk 的 hash 映射表，如果不抽离，任何异步 chunk 变动都会导致主包 `main.js` 的内容变化，从而破坏主包缓存。
3. **合理拆分 `vendors`（第三方库）**：
   - 通过 `optimization.splitChunks` 将不常变动的 `node_modules` 依赖单独打包成 `vendors` chunk，与频繁变动的业务代码隔离。
4. **固定模块 ID 和 Chunk ID**：
   - Webpack 5 在生产环境下已默认开启 `optimization.moduleIds: 'deterministic'` 和 `optimization.chunkIds: 'deterministic'`（Webpack 4 需手动配置 `HashedModuleIdsPlugin`），防止因为新增/删除一个模块导致后续所有模块的数字 ID 顺延变化，进而引发缓存雪崩。

---

## 随着 http2 的发展，webpack 有没有更好的打包方案

在 **HTTP/1.1** 时代，浏览器对同一域名有并发连接数限制（通常为 6 个），因此 Webpack 倾向于将代码合并成少数几个大包以减少请求数。

在 **HTTP/2** 时代，引入了**多路复用（Multiplexing）**、头部压缩和服务器推送等特性，单个 TCP 连接可以并行传输大量小文件，请求数量的开销大幅降低。

**HTTP/2 下的 Webpack 打包优化方案：**

1. **更细粒度的分包策略（Fine-grained Chunking）**：
   - 不再把所有 `node_modules` 塞进一个巨大的 `vendors.js` 中，而是通过 `splitChunks` 将较大的第三方库（如 `react`、`echarts`、`lodash` 等）拆分成多个独立的中等体积包（例如控制在 20KB ~ 100KB 之间）。
   - **优势**：一方面充分利用 HTTP/2 并行下载优势；另一方面极大提升**缓存粒度**——当只升级了某一个 npm 包时，其他包的浏览器缓存依然有效。
2. **注意适度拆分（避免过度碎片化）**：
   - 拆得太碎会导致 Gzip/Brotli 压缩率下降（文件越小，字典压缩效果越差），且 Webpack runtime 映射表体积增大。因此通常通过 `minSize`、`maxSize` 和 `maxInitialRequests` 来平衡包的数量与大小。

---

## Tree Shaking 的原理是什么

**Tree Shaking（摇树优化）** 用于在打包时移除 JavaScript 上下文中未被引用（Dead Code）的代码。

**核心原理：**

1. **依赖 ES Module 的静态结构**：
   - CommonJS（`require`）是动态加载的，只有在运行时才能确定依赖关系，难以静态分析。
   - ES Module（`import` / `export`）是静态的，模块依赖关系在**编译阶段**即可确定。
2. **两阶段实现**：
   - **标记阶段（Mark）**：Webpack 在编译阶段分析模块间的导入导出关系，将未被其他模块使用的导出（Unused Exports）标记为 `/* unused harmony export */`（在 Webpack 5 中通过 `usedExports: true` 开启）。
   - **清除阶段（Sweep）**：在代码压缩阶段，由 `Terser` 等压缩工具根据标记和副作用分析，将未被使用的死代码彻底从最终的 Bundle 中删除。
3. **副作用（Side Effects）处理**：
   - 某些模块虽然没有导出被使用，但导入它本身有副作用（如 `import './polyfill.js'` 或 `import './style.css'`）。
   - 在 `package.json` 中配置 `"sideEffects": false`（或指定有副作用的文件数组如 `["*.css"]`），可以告诉 Webpack 放心跳过完全未使用的模块，进一步提升 Tree Shaking 效果。

---

## vue-loader 的实现原理是什么

`vue-loader` 的核心任务是将 `.vue` 单文件组件（SFC）拆解并交由对应的 Webpack Loader 分别处理，最终再组装成一个标准的 JS 模块。

**核心流程：**

1. **解析 SFC**：使用 `@vue/compiler-sfc`（Vue 2 为 `vue-template-compiler`）将 `.vue` 文件解析为 `descriptor` 对象，提取出 `<template>`、`<script>`、`<style>` 等代码块。
2. **生成虚拟请求（Pitcher 机制）**：`vue-loader` 会把原 `.vue` 文件转换成一段包含多个 `import` 语句的 JS 代码，每个 `import` 都带有特殊的查询参数（Query），例如：
   - `import render from './App.vue?vue&type=template'`
   - `import script from './App.vue?vue&type=script&lang=ts'`
   - `import './App.vue?vue&type=style&index=0&lang=scss&scoped=true'`
3. **Pitcher Loader 拦截与分发**：`VueLoaderPlugin` 会在 Webpack 配置中动态克隆已有的普通规则（如 `.ts`、`.scss` 的 Loader 规则）并应用到对应的虚拟请求上。同时，`pitcher` loader 会拦截这些带 `?vue` 参数的请求，确保它们经过正确的 Loader 管道（如 `ts-loader`、`sass-loader`、`css-loader`）。
4. **Scoped CSS 处理**：如果 `<style>` 带有 `scoped` 属性，会为组件生成一个唯一的 `data-v-xxxxxx` 属性，同时在模板编译和 PostCSS 处理阶段为 DOM 元素和 CSS 选择器加上该属性，实现样式隔离。
5. **组装导出**：将编译后的 `script` 对象与 `render` 函数组装在一起，并注入热更新（HMR）代码，最终导出为标准 Vue 组件对象。

---

## 对于已经 import 但未实际使用的模块使用 webpack 还会对它打包吗？

**分情况讨论：**

1. **如果是开发环境（`mode: 'development'`）**：**会打包**。开发环境默认不开启压缩和 Tree Shaking。
2. **如果是生产环境（`mode: 'production'`）**：
   - **使用了 ES Module 且无副作用**：如果模块被 `import { a } from './utils'` 但未使用 `a`，且模块本身没有副作用（或在 `package.json` 中标记了 `"sideEffects": false`），Webpack 会通过 **Tree Shaking** 将其彻底移除，**不会**打包进最终产物。
   - **存在副作用**：如果被导入的模块内部有顶层副作用代码（例如修改了 `window` 全局变量、执行了 `console.log`、或者导入的是 CSS 文件），且未声明 `"sideEffects": false`，为了保证程序行为正确，Webpack **依然会将其打包**。
   - **使用了 CommonJS（`require`）**：由于 CommonJS 是动态的，Webpack 难以进行静态分析，通常**还是会打包**。

---

## Code Splitting 的原理是什么

**Code Splitting（代码分割）** 是指将原本打包在一起的单个巨大 Bundle 拆分成多个较小的 Chunk，以实现并行加载、按需加载和更好的浏览器缓存。

**核心原理：**

1. **构建 Chunk Graph**：Webpack 在编译完成所有模块后，根据配置规则（多入口、`splitChunks` 策略、或代码中的动态导入 `import()`）决定如何将模块分配到不同的 **Chunk** 中。
2. **静态分割（SplitChunks）**：分析模块在多个入口或 Chunk 中的被引用次数（`minChunks`）、体积（`minSize`）和来源（如 `node_modules`），将满足条件的公共模块抽离成独立的 Chunk，并在入口 HTML 中一并引入。
3. **动态分割（Dynamic Import）**：当解析到 `import('./module')` 语法时，Webpack 会将其视为一个新的分割点（Split Point），把该模块及其独有依赖单独打包成一个异步 Chunk，同时在原位置替换为 Webpack 的运行时加载函数（`__webpack_require__.e`），实现在代码执行到该处时才动态发起网络请求加载。

---

## 使用 webpack 如何分包

在 Webpack 中，主要有 **3 种**常见的分包方式：

1. **多入口配置（Entry Points）**：
   在 `entry` 中配置多个入口文件，Webpack 会为每个入口生成独立的 Bundle。
2. **防止重复与公共代码抽离（`optimization.splitChunks`）**：
   这是最常用的配置，用于将第三方库（`node_modules`）和被多次引用的公共业务模块抽离出来：
   ```javascript
   module.exports = {
     optimization: {
       splitChunks: {
         chunks: "all", // 同时对同步和异步代码进行分包
         minSize: 20000, // 生成 chunk 的最小体积（20KB）
         cacheGroups: {
           vendors: {
             test: /[\\/]node_modules[\\/]/,
             name: "vendors",
             priority: -10,
           },
           common: {
             minChunks: 2, // 至少被引用 2 次
             name: "common",
             priority: -20,
             reuseExistingChunk: true,
           },
         },
       },
     },
   };
   ```
3. **动态导入（Dynamic Imports）**：
   在代码中使用 ES 标准的 `import()` 语法（常用于 Vue/React 路由懒加载或大型弹窗组件按需加载）：
   ```javascript
   // 可配合魔法注释指定 chunk 名称和预加载策略
   const Home = () => import(/* webpackChunkName: "home" */ "./views/Home.vue");
   ```

---

## 如何压缩前端项目中 JS 的体积

1. **代码混淆与压缩（Minification）**：
   - Webpack 5 在 `mode: 'production'` 下默认使用 `TerserWebpackPlugin` 压缩 JS（去除空白、注释、缩短变量名、死代码消除）。
   - 也可配置 `terserOptions.compress.drop_console: true` 移除生产环境的 `console.log`。
   - 若追求更快的压缩速度，可使用 `esbuild` 或 `swc` 作为压缩器。
2. **Tree Shaking**：基于 ES Module 清除未使用的导出代码。
3. **按需引入与替换轻量级库**：用 `dayjs` 替代 `moment`，用 `lodash-es` 替代 `lodash`，组件库开启按需加载。
4. **合理配置 Babel（减少 Polyfill 冗余）**：
   - 使用 `@babel/preset-env` 的 `useBuiltIns: 'usage'` 按需引入 Polyfill，而不是全量引入 `core-js`。
   - 根据 `browserslist` 精准设置目标浏览器范围，避免为不需要支持的旧浏览器生成冗余转译代码。
5. **服务端传输压缩**：构建时配合 `CompressionWebpackPlugin` 生成 `.gz` / `.br` 文件，并开启服务器 Gzip 或 Brotli 压缩（通常可减少 60%~80% 的传输体积）。

---

## webpack 的 runtime 做了什么事情

Webpack 的 **Runtime（运行时代码）** 是指在浏览器运行打包后的代码时，用于**连接和加载各个模块化代码**所需的底层引导代码。

**核心职责：**

1. **模块注册与缓存管理**：维护一个 `__webpack_modules__` 对象（存放所有模块的工厂函数）和一个 `__webpack_module_cache__` 对象（缓存已执行过的模块导出结果，确保单例执行）。
2. **模拟模块化加载（`__webpack_require__`）**：实现浏览器端的模块加载函数，负责查找缓存、执行模块函数、返回 `module.exports`。
3. **处理 ES Module 与 CommonJS 互操作**：提供辅助函数（如 `__webpack_require__.d` 定义导出属性、`__webpack_require__.r` 标记 ES Module、`__webpack_require__.n` 兼容默认导出等）。
4. **管理异步 Chunk 加载**：维护已加载/加载中的 Chunk 状态表，包含 `__webpack_require__.e`（发起异步加载）和 `__webpack_require__.l`（动态创建 `<script>` 标签）以及 Chunk 的文件名/Hash 映射表。

---

## webpack 中的 code spliting 是如何动态加载 chunk 的？

当代码中出现 `import('./asyncModule.js')` 时，Webpack 的动态加载底层是通过 **JSONP + Promise** 实现的：

1. **编译转换**：Webpack 将 `import('./asyncModule.js')` 编译为：
   ```javascript
   __webpack_require__
     .e("asyncModule")
     .then(
       __webpack_require__.bind(__webpack_require__, "./src/asyncModule.js"),
     );
   ```
2. **发起加载（`__webpack_require__.e`）**：
   - 检查该 Chunk 的加载状态：如果已加载（值为 `0`），直接返回 `Promise.resolve()`；如果正在加载中，返回现有的 Promise。
   - 如果是首次加载，创建一个 `new Promise`，将其 `resolve` 和 `reject` 存入 `installedChunks[chunkId]` 中。
3. **动态插入 `<script>`（JSONP）**：
   - 调用 `__webpack_require__.l`，根据 Chunk ID 和 Hash 映射表拼接出完整 URL，动态创建一个 `<script>` 标签并插入到 `document.head` 中，发起网络请求。
4. **执行回调并 Resolve**：
   - 异步 Chunk 文件下载完成后执行，其代码被包裹在全局数组方法调用中：`self["webpackChunk"].push([[chunkId], { moduleId: moduleFn }])`。
   - Webpack 重写了该全局数组的 `push` 方法：它会将新拉取的模块注册到 `__webpack_modules__` 中，将 `installedChunks[chunkId]` 标记为 `0`，并调用之前保存的 `resolve()`。
5. **执行目标模块**：Promise 变为 fulfilled，执行 `.then()` 中的 `__webpack_require__`，加载并返回异步模块的导出内容。

---

## 打包器(webpack/rollup) 如何将打包后的 js 资源注入 html 中

打包器本身主要负责 JS/CSS 等模块的打包，将产物注入 HTML 通常是通过**插件**完成的（如 Webpack 的 `HtmlWebpackPlugin`，Rollup 的 `@rollup/plugin-html`）：

**核心原理：**

1. **监听构建输出钩子**：插件在打包器即将输出资源（如 Webpack 的 `compilation.hooks.processAssets` 或 `emit` 阶段）时介入。
2. **获取产物列表**：从编译上下文（`compilation`）中读取本次构建生成的所有入口 Chunk 对应的最终文件名（包含动态生成的 `[contenthash]`）以及配置的 `publicPath`。
3. **读取并解析 HTML 模板**：读取用户指定的模板文件（如 `public/index.html`），若未指定则使用默认模板。
4. **注入标签**：根据配置（如 `inject: 'body'` 或 `'head'`），自动生成 `<script defer src="..."></script>` 和 `<link rel="stylesheet" href="...">` 标签字符串，插入到 HTML 对应的位置。
5. **输出新 HTML**：将拼接好的完整 HTML 字符串作为一个新的静态资源写入输出列表，最终由打包器一并写入磁盘（`dist/index.html`）。

---

## 打包器(webpack/rollup) 如何加载 json、image 等非 Javascript 资源

打包器原生只认识 JS，加载非 JS 资源的核心思想是**“将其转换为 JS 模块（导出数据或 URL）”**：

1. **JSON 资源**：
   - **Webpack**：原生内置支持。读取 `.json` 文件内容后，直接将其包装为 `module.exports = { ... }` 的 JS 对象导出。
   - **Rollup**：需要配合 `@rollup/plugin-json`，将 JSON 对象转换为 ES Module 的 `export default { ... }` 及具名导出（支持 Tree Shaking）。
2. **Image / 字体等二进制资源**：
   - **Webpack 5**：内置了 **Asset Modules**（替代了旧版的 `file-loader` / `url-loader`）：
     - `asset/resource`：将图片原样输出到 `dist` 目录，并在 JS 中导出其最终的访问路径（如 `export default "/assets/logo.a1b2c3.png"`）。
     - `asset/inline`：将图片读取为 Buffer 并编码为 **Base64 DataURL**，直接作为字符串内联到 JS 代码中。
     - `asset`：自动根据文件大小阈值（默认 8KB）在 `resource` 和 `inline` 之间自动切换。
   - **Rollup**：通过 `@rollup/plugin-url` 或 `@rollup/plugin-image` 实现类似逻辑（小图转 Base64，大图拷贝文件并导出路径）。

---

## 打包器(webpack/rollup) 如何加载 style 样式资源

样式资源（CSS / Less / Sass）的加载通常分为**编译转换**和**应用到页面**两个阶段：

1. **预处理器编译**：如果使用了 Less/Sass，先由 `less-loader` / `sass-loader` 将其编译为标准 CSS；再由 `postcss-loader` 处理兼容性前缀。
2. **CSS 转 JS 模块**：由 `css-loader` 解析 CSS 文件中的 `@import` 和 `url()`（把图片等依赖交给对应的资源 Loader 处理），最终将 CSS 文本转换为一段 JS 字符串模块导出。
3. **将样式应用到浏览器（两种方案）**：
   - **开发环境（内联插入）**：使用 `style-loader`（Rollup 中如 `rollup-plugin-postcss` 默认行为）。它会生成一段运行时 JS 代码，在浏览器执行时动态创建 `<style>` 标签，并将 CSS 字符串插入到 `<head>` 中（支持样式热更新 HMR）。
   - **生产环境（抽离为独立文件）**：使用 `MiniCssExtractPlugin`（替代 `style-loader`）。它会在构建阶段将所有 CSS 代码提取合并为独立的 `.css` 文件，最终通过 `<link rel="stylesheet">` 注入 HTML，避免 JS 阻塞样式渲染，且支持浏览器并行加载和独立缓存。

---

## 如何提升 webpack 构建资源的速度

（可从**缓存、并发、减少范围、替换编译器**四个核心维度回答）

1. **开启持久化缓存（最立竿见影）**：Webpack 5 开启 `cache: { type: 'filesystem' }`，将编译结果缓存到磁盘，二次构建极快。
2. **缩小文件检索与编译范围**：
   - Loader 配置明确的 `include: path.resolve(__dirname, 'src')` 或 `exclude: /node_modules/`。
   - 精简 `resolve.extensions`，配置 `resolve.alias` 减少路径查找耗时。
3. **多进程并行处理**：
   - 使用 `thread-loader` 开启多进程执行耗时 Loader（注意进程启动有约 600ms 开销，仅用于大型项目）。
   - `TerserWebpackPlugin` 开启 `parallel: true` 多核压缩。
4. **使用 Rust / Go 工具替代 JS 工具**：
   - 使用 `swc-loader` 或 `esbuild-loader` 替代 `babel-loader` 进行代码转译。
   - 使用 `EsbuildPlugin` 或 SWC 替代 Terser 进行代码压缩。
5. **区分开发与生产环境**：开发环境关闭压缩、Tree Shaking、CSS 抽离，并使用构建速度快的 `devtool: 'eval-cheap-module-source-map'`。

---

## 如何分析前端打包体积

分析打包体积的核心是**可视化定位大模块和重复依赖**，常用工具与方法如下：

1. **webpack-bundle-analyzer（最常用）**：
   - 在 Webpack 插件中配置 `BundleAnalyzerPlugin`，构建后会启动一个本地服务，展示交互式的 **Treemap（矩形树状图）**。
   - 可以直观看到每个 Chunk 的原始大小（Stat）、解析后大小（Parsed）和 Gzip 后大小，快速定位体积异常的第三方库（如 `moment`、`lodash`、未按需引入的 UI 库）或重复打包的模块。
2. **webpack-stats + 官方/在线分析工具**：
   - 执行 `webpack --profile --json > stats.json` 生成详细的构建统计文件。
   - 将 `stats.json` 上传至 **Webpack Analyse**、**Statoscope** 或 **Bundle Buddy** 进行深度分析（如追踪某个模块究竟是被谁引入的）。
3. **VS Code 插件（编码阶段预防）**：
   - 安装 **Import Cost** 插件，在写 `import` 语句时实时显示引入包的大小，防患于未然。
4. **Bundlephobia 网站**：
   - 在安装新的 npm 包之前，通过 `bundlephobia.com` 查询该包的体积及 Tree Shaking 支持情况。

---

## webpack 中是如何处理 new URL 资源的

在 **Webpack 5** 中，原生支持了符合 Web 标准的 `new URL('./asset.png', import.meta.url)` 语法，用于动态或静态引用本地静态资源（如图片、Web Worker 脚本等）。

**处理原理：**

1. **静态分析识别**：Webpack 在解析 AST 时，如果遇到 `new URL(stringLiteral, import.meta.url)` 这种特定模式的表达式，会自动将其识别为一个资源依赖，而不需要手动配置 `file-loader`。
2. **打包与路径替换**：
   - Webpack 会将目标资源按照 `asset/resource` 模块类型进行打包，输出到 `dist` 目录并生成带 Hash 的文件名。
   - 编译后的代码会将 `new URL(...)` 替换为基于 Webpack 运行时 `publicPath`（`__webpack_require__.p`）和 `import.meta.url` 拼接出的最终资源 URL。
3. **典型应用场景**：
   - **Web Worker**：`new Worker(new URL('./worker.js', import.meta.url))` —— Webpack 5 原生支持，无需再安装 `worker-loader`。
   - **动态图片路径**：在组件中直接获取经过打包处理后的图片绝对 URL。

---

## webpack 的打包流程是什么样的

Webpack 的完整打包流程可以概括为 **初始化 -> 编译 -> 输出** 三大阶段，共 7 个核心步骤：

1. **初始化参数**：读取并合并 `webpack.config.js` 和命令行（CLI）传入的配置参数，得到最终配置。
2. **初始化 Compiler 与插件**：基于最终配置创建全局唯一的 `Compiler` 实例，并遍历执行所有配置的 Plugin 的 `apply(compiler)` 方法，完成生命周期钩子的订阅。
3. **确定入口（Entry）**：调用 `compiler.run()` 启动编译，根据配置中的 `entry` 找到所有入口文件，并创建本次构建的 `Compilation` 对象。
4. **编译模块（Make 阶段）**：从入口文件开始，调用匹配到的 `Loader` 对文件内容进行转译；随后利用解析器（Acorn）将转译后的 JS 代码解析为 **AST**，收集其中的 `import`/`require` 依赖，再递归编译所有依赖模块，最终形成完整的**模块依赖图（Module Graph）**。
5. **组装 Chunk（Seal 阶段）**：根据入口、动态导入（`import()`）以及 `splitChunks` 分包规则，将相互关联的模块组合成一个个 **Chunk**，并执行代码优化（如 Tree Shaking、作用域提升、代码压缩等）。
6. **生成资源（Assets）**：将每个 Chunk 转换成最终要输出的静态文件代码（注入 Webpack Runtime 引导代码），存入 `compilation.assets` 对象中。
7. **写入磁盘（Emit 阶段）**：触发 `emit` 钩子后，根据配置的 `output.path` 和 `output.filename`，通过 Node.js 文件系统将 `assets` 中的所有文件内容写入磁盘，完成打包。
