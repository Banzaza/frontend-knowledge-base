# 前端 CI/CD 最佳实践全指南

前端 CI/CD 的核心目标是在**保障代码质量与线上稳定性**的前提下，最大化**构建与交付效率**。一套成熟的前端流水线应当实现：提交即验证、构建可缓存、发布可灰度、故障秒回滚。

---

## 一、 流水线全景架构

```text
[代码提交 / PR]
       │
       ▼
┌─────────────────────────────────────────┐
│ 1. 静态检查与门禁 (Fast Fail - < 2min)    │
│    ESLint / Prettier / TypeScript / 依赖安全 │
└─────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│ 2. 自动化测试 (Quality Gate - < 5min)    │
│    Vitest 单元测试 / 组件测试 / 覆盖率检查   │
└─────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│ 3. 构建与产物优化 (Build - < 3min)        │
│    缓存命中 / 环境变量注入 / 产物体积预算    │
└─────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│ 4. 端到端与性能验收 (Preview / Staging)   │
│    Preview 环境部署 / Playwright / Lighthouse│
└─────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│ 5. 生产发布与观测 (Production Deploy)     │
│    OSS/CDN 上传 / 灰度放量 / Sentry SourceMap│
└─────────────────────────────────────────┘
```

---

## 二、 分阶段核心实践

### 1. 代码提交与静态门禁（Shift Left 左移）

问题发现越早，修复成本越低。

- **本地拦截（可选但推荐）**：使用 `simple-git-hooks` + `lint-staged`，在 `git commit` 时仅对暂存区文件执行 Lint 和格式化，避免把低级错误推向远端。
- **PR 强制门禁**：
  - **类型检查**：单独运行 `tsc --noEmit`（Vite 等构建工具默认跳过类型检查）。
  - **代码规范**：运行 `eslint` 与 `stylelint`，配置 `--max-warnings 0` 防止警告堆积。
  - **依赖安全扫描**：使用 `pnpm audit --audit-level=high` 拦截高危漏洞依赖。

### 2. 自动化测试策略

遵循测试金字塔原则，避免在 CI 中运行过多脆弱的 UI 测试：

- **单元测试 & 工具函数**：使用 **Vitest**，配合 `--changed` 参数在 PR 阶段仅运行受变更影响的用例。
- **核心链路 E2E 测试**：使用 **Playwright**，在预览环境部署完成后，针对登录、下单、核心表单等关键路径执行冒烟测试，失败时自动保存 Trace 录屏与截图作为 CI Artifact。

### 3. 构建性能极致优化

前端 CI 耗时大户通常是依赖安装与打包构建，需重点优化：

- **包管理器与缓存**：
  - 优先使用 **pnpm**，并在 CI 中缓存 pnpm global store（`~/.local/share/pnpm/store`），安装耗时可从数分钟降至 15 秒内。
  - 锁定依赖版本，CI 中强制使用 `pnpm install --frozen-lockfile`。
- **构建缓存（Monorepo / 大型项目）**：
  - 引入 **Turborepo** 或 **Nx**，配置远程缓存（Remote Cache）。未修改的子包直接复用历史构建产物，实现秒级构建。
- **产物体积预算（Bundle Budget）**：
  - 使用 `size-limit` 或构建插件监控 JS/CSS 体积，当单次 PR 导致首屏包体积增长超过阈值（如 `+10KB`）时自动在 PR 中评论预警或阻断合并。

### 4. 部署架构与发布策略

现代前端部署推荐**“静态资源上对象存储 + CDN，HTML 走边缘/网关控流”**的分离架构：

- **多环境策略**：
  - `feature/*` 分支（PR）：自动生成独立的 **Preview URL**（如 `pr-123.preview.example.com`），方便产品、设计、测试提前验收。
  - `main` 分支：合并后自动发布至 **Staging（预发）** 环境。
  - `Tag (v*.*.*)` 或手动审批：触发 **Production（生产）** 发布。
- **上传顺序（极其关键）**：
  1. 先上传带 Content Hash 的静态资源（`*.js`、`*.css`、`assets/*`），设置 `Cache-Control: public, max-age=31536000, immutable`。
  2. 再上传入口文件 `index.html`，设置 `Cache-Control: no-cache, no-store, must-revalidate`。
  - _原因_：防止用户加载了新的 `index.html`，但对应的 JS chunk 尚未上传完毕导致 404 白屏。
- **灰度发布与秒级回滚**：
  - 通过网关（Nginx / Cloudflare Workers / 边缘函数）根据 Cookie、Header 或流量比例分发不同版本的 `index.html`。
  - 发现线上严重 Bug 时，无需重新执行构建流水线，只需在网关层将流量切回上一个版本的 `index.html` 即可实现**秒级回滚**。

### 5. 可观测性与监控闭环

部署完成不代表 CI/CD 结束：

- **SourceMap 自动上传与清理**：构建时生成 `hidden-source-map`，通过 CI 上传至 Sentry / Datadog 等监控平台，随后**务必删除部署包中的 `.map` 文件**，防止源码泄露。
- **Lighthouse CI**：对 Preview 或 Staging 环境自动跑分（LCP、CLS、INP），防止性能退化合入主干。
- **发布通知**：将构建状态、Preview 链接、变更日志（Changelog）自动推送至飞书/钉钉/Slack 群。

---

## 三、 完整 GitHub Actions 实战配置模板

将以下文件保存为 `.github/workflows/ci-cd.yml`：

```yaml
name: Frontend CI/CD Pipeline

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
    tags: ["v*"]

# 同一分支的新提交自动取消旧的未完成流水线，节省 CI 资源
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

env:
  NODE_VERSION: "22"
  PNPM_VERSION: "9"

jobs:
  # ==========================================
  # 阶段 1：代码质量与单元测试 (并行提速)
  # ==========================================
  quality-and-test:
    name: Lint, TypeCheck & Unit Test
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: ${{ env.PNPM_VERSION }}

      - name: Setup Node.js with pnpm cache
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "pnpm"

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Lint & Format Check
        run: pnpm run lint

      - name: TypeScript Type Check
        run: pnpm run typecheck

      - name: Run Unit Tests
        run: pnpm run test:unit -- --coverage

  # ==========================================
  # 阶段 2：构建产物与体积检查
  # ==========================================
  build:
    name: Build Application
    runs-on: ubuntu-latest
    needs: quality-and-test
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: ${{ env.PNPM_VERSION }}

      - name: Setup Node.js with pnpm cache
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "pnpm"

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Build project
        env:
          # 根据分支或 Tag 注入对应环境变量
          VITE_APP_ENV: ${{ startsWith(github.ref, 'refs/tags/v') && 'production' || 'staging' }}
        run: pnpm run build

      - name: Upload SourceMaps to Sentry (Production only)
        if: startsWith(github.ref, 'refs/tags/v')
        env:
          SENTRY_AUTH_TOKEN: ${{ secrets.SENTRY_AUTH_TOKEN }}
        run: |
          pnpm sentry-cli sourcemaps upload --org your-org --project your-project ./dist
          # 上传后清理 .map 文件，防止暴露到公网 CDN
          find ./dist -name "*.map" -type f -delete

      - name: Upload build artifact
        uses: actions/upload-artifact@v4
        with:
          name: dist-bundle
          path: dist/
          retention-days: 7

  # ==========================================
  # 阶段 3A：PR 预览环境部署 & E2E 验收
  # ==========================================
  deploy-preview:
    name: Deploy PR Preview & E2E
    runs-on: ubuntu-latest
    needs: build
    if: github.event_name == 'pull_request'
    environment:
      name: preview
      url: https://pr-${{ github.event.number }}.preview.example.com
    steps:
      - name: Download build artifact
        uses: actions/download-artifact@v4
        with:
          name: dist-bundle
          path: dist/

      - name: Deploy to Preview Storage
        run: |
          echo "Deploying dist/ to pr-${{ github.event.number }}.preview.example.com..."
          # 示例：使用 AWS S3 / 阿里云 OSS CLI 同步文件
          # ossutil cp -r -f ./dist oss://preview-bucket/pr-${{ github.event.number }}/

      - name: Run Playwright E2E Smoke Tests
        env:
          BASE_URL: https://pr-${{ github.event.number }}.preview.example.com
        run: |
          npx playwright install --with-deps chromium
          npx playwright test --grep @smoke

  # ==========================================
  # 阶段 3B：生产环境部署 (仅限 Tag 触发)
  # ==========================================
  deploy-production:
    name: Deploy to Production
    runs-on: ubuntu-latest
    needs: build
    if: startsWith(github.ref, 'refs/tags/v')
    environment:
      name: production
      url: https://www.example.com
    steps:
      - name: Download build artifact
        uses: actions/download-artifact@v4
        with:
          name: dist-bundle
          path: dist/

      - name: Deploy Static Assets (Long Cache)
        run: |
          echo "1. Uploading hashed JS/CSS/Assets first..."
          # 排除 index.html，优先上传带 hash 的静态资源
          # aws s3 sync ./dist s3://prod-bucket/ --exclude "index.html" --cache-control "public,max-age=31536000,immutable"

      - name: Deploy Entry HTML (No Cache)
        run: |
          echo "2. Uploading index.html with no-cache..."
          # aws s3 cp ./dist/index.html s3://prod-bucket/index.html --cache-control "no-cache,no-store,must-revalidate"

      - name: Purge CDN Cache
        run: |
          echo "3. Invalidating CDN cache for /index.html..."
          # 调用 CDN 刷新接口，仅刷新入口 HTML 路径

      - name: Notify Team
        if: always()
        run: |
          echo "Sending deployment status notification (${{ job.status }}) to Webhook..."
```

---

## 四、 落地实施 Checklist

在团队中推进前端 CI/CD 时，建议按以下优先级分步落地：

- **P0（基础保障，1天内落地）**
  - [ ] 配置 Git 分支保护规则（禁止直接 Push 到 `main`，必须通过 PR 合并）。
  - [ ] 流水线接入 `lint`、`typecheck` 和 `build` 校验，不通过禁止合并。
  - [ ] 开启包管理器缓存（pnpm/npm/yarn cache）并配置 `concurrency` 取消冗余任务。
  - [ ] 规范静态资源与 `index.html` 的上传顺序及 `Cache-Control` 响应头。

- **P1（效率与体验，1周内落地）**
  - [ ] 为每个 PR 自动生成独立 Preview 预览环境，并在 PR 评论区自动回复访问链接。
  - [ ] 接入 Sentry SourceMap 自动上传与构建后 `.map` 文件自动清理。
  - [ ] 接入核心业务单元测试（Vitest），配置覆盖率基线。

- **P2（高可用与极致性能，持续演进）**
  - [ ] 引入 Monorepo 增量构建与远程缓存（Turborepo / Nx）。
  - [ ] 接入 Playwright 核心路径 E2E 自动化冒烟测试与 Lighthouse CI 性能评分门禁。
  - [ ] 建立多版本共存的灰度发布机制，确保线上异常可在 10 秒内完成无感回滚。
