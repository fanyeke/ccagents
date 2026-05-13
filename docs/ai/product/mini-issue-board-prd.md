# Mini Issue Board PRD

## 1. Problem Statement

开发团队需要一个轻量级、匿名的问题反馈收集工具，方便外部用户提交反馈意见，同时为管理员提供统一的查看和状态管理界面。本项目同时也是 AI 开发流程的完整演练项目，用于验证从需求澄清到集成审查的全链路工作流。

## 2. Goals

- 提供一个简洁的匿名反馈提交页面，用户可以填写反馈内容并选择是否公开昵称
- 提供一个受密码保护的管理页面，管理员可以查看所有反馈并标记为已解决
- 支持反馈列表分页查询，按创建时间倒序排列
- 验证 AI 开发流程的完整工作链：需求澄清 → 架构讨论 → 任务分解 → 并行开发 → 独立测试 → 集成审查

## 3. Non-Goals

- 不提供用户注册/登录系统
- 不提供附件上传功能
- 不提供反馈分类或标签功能
- 不提供数据统计或分析仪表盘
- 不涉及生产部署或 CI/CD 配置
- 不提供邮件通知或站外推送

## 4. Users / Actors

| Actor | Description |
|---|---|
| **提交者（匿名用户）** | 访问公开页面，提交问题反馈，可选填昵称 |
| **管理员** | 通过密码验证后进入管理页面，查看和管理反馈状态 |

## 5. Primary Scenarios

### S1: 提交反馈
1. 用户访问首页
2. 填写反馈标题、内容，可选填昵称
3. 点击提交
4. 系统保存反馈，页面显示成功提示
5. 表单保持可用，可继续提交

### S2: 管理登录
1. 管理员访问 `/admin`
2. 输入管理密码
3. 验证通过后进入管理面板
4. 验证失败则提示密码错误

### S3: 管理反馈列表
1. 管理员进入管理面板
2. 系统加载所有反馈，默认按创建时间倒序排列
3. 支持分页浏览
4. 每条反馈显示：昵称（如有）、标题、内容、状态、提交时间

### S4: 标记已解决
1. 管理员在反馈列表中点击"标记已解决"
2. 系统更新反馈状态为 `resolved`
3. 界面即时更新，反馈状态变为"已解决"

## 6. Requirements

| ID | Requirement | Priority | Notes |
|---|---|---|---|
| REQ-001 | 系统应提供公开的反馈提交页面 | P0 | 作为首页 |
| REQ-002 | 用户可提交包含标题和内容的反馈 | P0 | |
| REQ-003 | 用户可选择填写昵称或完全匿名 | P0 | 昵称非必填 |
| REQ-004 | 提交成功后页面上显示成功提示 | P0 | 不跳转页面 |
| REQ-005 | 管理页面需密码验证后方可访问 | P0 | |
| REQ-006 | 错误密码应提示而不泄露任何信息 | P1 | |
| REQ-007 | 管理页面展示所有反馈列表，按创建时间倒序排列 | P0 | |
| REQ-008 | 反馈列表支持分页查询 | P1 | |
| REQ-009 | 管理员可将反馈标记为已解决 | P0 | |
| REQ-010 | 系统使用 PostgreSQL 数据库持久化存储 | P0 | Docker 容器运行 |
| REQ-011 | 系统采用前后端分离架构 | P0 | 分别独立开发 |

## 7. Business Rules

| Rule ID | Rule | Rationale |
|---|---|---|
| BR-001 | 管理密码在开发阶段可硬编码于代码中 | 降低初始复杂度，后续可抽离为环境变量 |
| BR-002 | 反馈提交后不允许删除或编辑 | 保持简单，管理侧仅可标记状态 |
| BR-003 | 已解决的反馈不可再恢复为 open 状态 | 最小化状态变更逻辑 |
| BR-004 | 公开页面不暴露任何管理入口或 API 路径提示 | 安全性考量 |
| BR-005 | 创建反馈时不校验 nickname 唯一性 | 匿名设计，无需身份绑定 |

## 8. Acceptance Criteria

| ID | Given | When | Then | Verification Type |
|---|---|---|---|---|
| AC-001 | 用户访问首页 | 页面加载完成 | 能看到反馈提交表单 | E2E |
| AC-002 | 用户填写 title、content 并提交 | 点击提交按钮 | 反馈保存成功，页面显示绿色成功提示，表单内容清空 | E2E |
| AC-003 | 用户不填 nickname 提交 | 同上 | 反馈保存成功，列表中 nickname 显示为"匿名" | E2E |
| AC-004 | 用户 title 或 content 为空时提交 | 点击提交按钮 | 表单校验阻止提交，提示必填字段 | Unit |
| AC-005 | 管理员访问 `/admin` | 页面加载完成 | 显示密码输入界面 | E2E |
| AC-006 | 管理员输入正确密码 | 点击登录 | 进入管理面板，显示反馈列表 | E2E |
| AC-007 | 管理员输入错误密码 | 点击登录 | 提示密码错误，不进入管理面板 | E2E |
| AC-008 | 管理员在管理面板中点击标记已解决 | 点击操作 | 该反馈状态变为 resolved，界面更新 | E2E |
| AC-009 | 反馈数量超过一页 | 进入管理面板 | 显示分页控件，可翻页浏览 | Integration |
| AC-010 | 未登录直接访问管理 API 路由 | 发送 API 请求 | 返回 401 未授权 | Integration |

## 9. Edge Cases and Failure Modes

| ID | Edge Case | Expected Behavior |
|---|---|---|
| EC-001 | 用户提交超大文本内容（>10KB） | 前端和后端同时校验，拒绝过长内容并提示 |
| EC-002 | 同时多个管理员标记同一反馈 | 乐观锁或最后写入生效，成功后端应返回正确状态 |
| EC-003 | 数据库连接失败 | 后端返回 503，前端显示"服务暂不可用"提示 |
| EC-004 | 分页参数异常（页码为负、过大） | 后端纠正为合理值（页码≥1），返回有效数据 |
| EC-005 | 反馈 ID 不存在时请求标记解决 | 后端返回 404 |
| EC-006 | XSS 输入（标题/内容包含恶意脚本） | 前后端对输出进行转义处理 |
| EC-007 | 管理密码被暴力猜测 | 应用层速率限制（可选实施） |

## 10. Non-Functional Requirements

| NFR | Target | Notes |
|---|---|---|
| 响应时间 | API 响应 < 500ms (P99) | 本地环境基准 |
| 安全性 | 用户输入做 HTML 转义输出 | 防止 XSS |
| 可维护性 | 前后端独立代码库结构，清晰分层 | 便于通过 worktree 并行开发 |
| 浏览器兼容 | 现代浏览器最新两个版本 | Chrome, Firefox, Safari, Edge |

## 11. Confirmed / Assumed / Open

### Confirmed
- 项目名称：Mini Issue Board
- 用户可匿名提交反馈，可选填昵称
- 管理页面受密码保护，密码开发阶段硬编码
- 数据字段：id, nickname(可选), title, content, status(open/resolved), created_at
- 数据库：PostgreSQL 17（新起 Docker 容器）
- ORM：Prisma
- 前端：React + TypeScript + Vite + Tailwind CSS
- 后端：Express + TypeScript
- 列表：支持分页，按创建时间倒序
- 提交反馈后显示成功提示
- 管理面板与前端同应用，路由在 `/admin`
- 部署目标：本地验证

### Assumed
- 前端开发端口为 5173（Vite 默认），后端端口为 3001
- 新 Docker 容器映射端口待定（建议 5433 以避免与现有冲突）
- 管理密码初始值待定（建议开发期使用临时密码）
- 分页大小默认为 10 条/页
- 管理密码验证使用简单 Token 机制（session / JWT 待架构阶段决定）

### Open Questions
- Docker PostgreSQL 新容器的具体端口映射需在架构阶段确认
- 管理密码初值需在架构阶段设定
- 后端运行时是否使用 ts-node / tsx / 编译后运行，待架构阶段决定
- E2E 测试框架选择（Playwright / Cypress）待测试阶段决定

## 12. Suggested Input for `/speckit.specify`

```
Feature: Mini Issue Board — 匿名问题反馈板

为用户提供轻量级匿名反馈提交及管理功能。

Actors: 匿名用户(提交者), 管理员
Scenarios: S1(提交反馈) / S2(管理登录) / S3(管理反馈列表) / S4(标记已解决)

Key Requirements:
- REQ-001~REQ-011 见上方需求表
- 技术栈: React+Vite+Tailwind / Express+TypeScript / Prisma / PostgreSQL

Constraints:
- 前后端分离架构
- 同一前端应用，管理路由为 /admin
- 管理页密码保护
- 极简设计，无附件/标签/统计分析

Quality Gates:
- AC-001 ~ AC-010 见上方验收标准
- API Contract 需前后端对齐
- 80%+ 测试覆盖率
```

---

**Handoff Summary**

| Next Step | Recommended Agent | Key Content |
|---|---|---|
| 架构讨论 | `system-architect` | 确认数据库端口、密码策略、Token 鉴权机制、前后端目录结构 |
| 任务分解 | `delivery-lead` | Spec Kit 拆分 spec/plan/tasks，按 frontend/backend 分 worktree |
| 并行开发 | `frontend-developer` + `backend-developer` | 基于 spec 和 API contract 并行实现 |
| 独立测试 | `test-engineer` | 基于 AC 和 API contract 编写测试 |
| 集成审查 | `integration-reviewer` | 验收对齐、回归测试、合并决策 |

---

*PRD 版本: v1.0*  
*冻结日期: 2026-05-13*  
*需求澄清人: requirement-clarifier agent*
