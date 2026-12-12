# 团队 Git 工作流与协作规范

本文档定义了团队在日常开发、代码评审、版本发布及紧急修复中的标准 Git 工作流，旨在保障主干代码稳定性、提升协作效率并确保提交历史清晰可追溯。

---

## 一、 工作流选型与核心原则

### 1. 选型建议（按业务场景匹配）

- **持续交付 / Web 服务 / SaaS 产品（推荐）**：采用 **GitHub Flow** 或 **Trunk-Based Development（基于主干开发）**，强调短生命周期特性分支与高频合并。
- **多版本维护 / 客户端 App / 定期发版项目**：采用 **GitLab Flow（带环境/发布分支）** 或精简版 **Git Flow**，支持多版本并行与预发布验证。

### 2. 核心原则

- **主干永远可发布**：`main` 分支必须随时处于可编译、测试通过、可部署的状态。
- **禁止直接向受保护分支 Push**：所有变更必须通过 Pull Request (PR) / Merge Request (MR) 合入。
- **小步快跑**：单个特性分支生命周期尽量控制在 **1~3 天** 内，避免长期不合并导致的“合并地狱”。

---

## 二、 分支模型与命名规范

### 1. 分支类型定义

| 分支类型          | 命名格式                           | 生命周期 | 来源分支           | 合并目标             | 说明                                     |
| :---------------- | :--------------------------------- | :------- | :----------------- | :------------------- | :--------------------------------------- |
| **主干分支**      | `main`                             | 永久     | -                  | -                    | 生产环境代码基准，受严格保护，仅接受合并 |
| **开发集成分支**  | `develop` _(可选)_                 | 永久     | `main`             | `main` / `release/*` | 仅在需要多特性联调且非持续部署时启用     |
| **功能分支**      | `feature/<模块>-<简述>`            | 临时     | `main`             | `main`               | 新功能开发，合并后立即删除               |
| **缺陷修复分支**  | `fix/<issue号>-<简述>`             | 临时     | `main`             | `main`               | 非紧急 Bug 修复，合并后立即删除          |
| **发布分支**      | `release/v<主>.<次>.<修订>`        | 临时     | `main` / `develop` | `main`               | 封板测试、版本号升级与发布前微调         |
| **紧急修复分支**  | `hotfix/v<版本>-<简述>`            | 临时     | `main` (Tag)       | `main` (+ `develop`) | 线上 P0/P1 级别故障紧急修复              |
| **重构/杂项分支** | `chore/<简述>` / `refactor/<简述>` | 临时     | `main`             | `main`               | 依赖升级、构建脚本调整、无功能变化重构   |

### 2. 命名规范要求

- 全部使用**小写字母**，单词间使用连字符 `-` 连接，禁止出现空格、中文或特殊符号。
- 关联任务管理系统（如 Jira / Linear / GitHub Issues）时，建议带上单号：
  - 推荐：`feature/PROJ-102-user-oauth`、`fix/PROJ-205-payment-timeout`
  - 不推荐：`feature/addNewLogin`、`fix_bug_final_v2`

---

## 三、 Commit 提交规范（Conventional Commits）

所有提交信息必须遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范，便于自动生成 Changelog 与语义化版本号。

### 1. 格式模板

```text
<type>(<scope>): <subject>
<空行>
<body>
<空行>
<footer>
```

### 2. Type 类型说明

- `feat`：新增功能（Feature）
- `fix`：修复 Bug
- `docs`：仅修改文档（README、注释等）
- `style`：代码格式调整（空格、分号等，不影响逻辑）
- `refactor`：代码重构（既不新增功能也不修复 Bug）
- `perf`：性能优化
- `test`：新增或修改测试用例
- `build`：构建系统或外部依赖变更（Webpack、Docker、npm/pip 等）
- `ci`：CI/CD 配置文件和脚本修改（GitHub Actions、GitLab CI 等）
- `chore`：其他不修改源码或测试文件的杂项修改
- `revert`：回滚先前的某次 Commit

### 3. 提交示例

```text
feat(auth): 支持飞书扫码登录与自动绑定账号

- 新增飞书 OAuth2 回调接口与 Token 校验逻辑
- 首次扫码登录时自动创建本地用户映射记录

Closes #142
```

---

## 四、 标准日常开发流程

### 1. 创建分支并开发

```bash
# 1. 切换至主干并拉取最新代码
git checkout main
git pull origin main

# 2. 创建功能分支
git checkout -b feature/PROJ-108-order-export

# 3. 编写代码并按原子粒度提交
git add .
git commit -m "feat(order): 新增订单明细 CSV 异步导出接口"
```

### 2. 同步主干最新变更（推荐 Rebase 保持线性历史）

在提交 PR 前或开发过程中主干有更新时，将主干变基到当前分支：

```bash
git fetch origin
git rebase origin/main

# 若发生冲突，解决冲突后执行：
git add <冲突文件>
git rebase --continue

# 推送至远端（若此前已推送过该分支，需使用安全的强制推送）
git push --force-with-lease origin feature/PROJ-108-order-export
```

### 3. 提交 PR / MR 与 Code Review

1. 在代码托管平台发起 Pull Request，目标分支选择 `main`。
2. 填写清晰的 PR 描述：**变更背景、实现方案、自测截图/结果、关联 Issue**。
3. 至少指定 **1~2 名 Reviewer** 进行代码审查，确保：
   - 无明显逻辑漏洞、安全隐患或性能瓶颈；
   - 单元测试覆盖核心路径且 CI 流水线全绿；
   - 符合团队代码风格规范。

### 4. 分支合并策略（Merge Strategy）

- **特性/修复分支 -> `main`**：推荐使用 **Squash and Merge（压缩合并）**。将功能分支上零散的 WIP 提交压缩为一条干净的语义化 Commit 合入主干，保持 `main` 历史极度整洁。
- **`release/*` 或 `hotfix/*` -> `main`**：使用 **Create a Merge Commit（常规合并）**，保留完整的发布合并节点。
- 合并完成后，立即勾选或手动删除远端与本地的临时分支。

---

## 五、 版本发布与紧急修复流程

### 1. 常规版本发布（Tag 驱动）

1. 当 `main` 达到发版要求时，拉取发布分支或直接在 `main` 上创建语义化版本 Tag（遵循 `vMAJOR.MINOR.PATCH`）：
   ```bash
   git checkout main
   git pull origin main
   git tag -a v1.4.0 -m "Release v1.4.0: 上线订单导出与权限优化"
   git push origin v1.4.0
   ```
2. CI/CD 监听到 `v*` 格式的 Tag 后，自动触发构建、镜像打包与生产环境部署。

### 2. 线上紧急修复（Hotfix）

```bash
# 1. 基于当前线上版本 Tag 创建 hotfix 分支
git checkout -b hotfix/v1.4.1-fix-null-pointer v1.4.0

# 2. 修复问题并提交
git commit -m "fix(payment): 修复回调参数为空导致的空指针异常"

# 3. 推送并提交 PR 合入 main
git push origin hotfix/v1.4.1-fix-null-pointer

# 4. PR 合并后，在 main 上打补丁版本 Tag 触发发布
git checkout main
git pull origin main
git tag -a v1.4.1 -m "Hotfix v1.4.1: 修复支付回调空指针异常"
git push origin v1.4.1
```

_(注：若团队维护有 `develop` 分支，需同步将 `hotfix` 合并回 `develop`，防止后续发版丢失修复。)_

---

## 六、 仓库安全与自动化门禁配置

在 GitHub / GitLab 仓库设置中，建议为 `main` 分支开启以下保护规则（Branch Protection Rules）：

1. **禁止直接推送与强制推送**：勾选 `Require a pull request before merging`，关闭 `Allow force pushes`。
2. **强制 Code Review 审批**：设置 `Required approving reviews` 至少为 **1**（核心仓库建议为 **2**），并在有新提交推送时自动重置旧审批（`Dismiss stale pull request approvals`）。
3. **强制 CI 状态检查通过**：勾选 `Require status checks to pass before merging`，绑定以下自动化门禁：
   - **Commit Lint**：校验 Commit Message 格式是否符合规范；
   - **Code Lint & Type Check**：ESLint / Prettier / Ruff / Mypy / TSC 静态检查；
   - **Unit & Integration Tests**：自动化测试套件全部通过且覆盖率不低于阈值；
   - **Security Scan**：依赖漏洞扫描与敏感密钥（Secret）防泄漏检测。
4. **自动清理机制**：开启 `Automatically delete head branches`，PR 合并后自动删除远端特性分支。
