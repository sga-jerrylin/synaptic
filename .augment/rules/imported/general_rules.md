---
type: "agent_requested"
description: "Example description"
---
# General Rules: SGA 上下文智能平台 (CIP)

## 1.0 项目总则 (Project Philosophy)
- **单一职责原则:** 每个服务、模块、函数都应只做一件事。
- **KISS (Keep It Simple, Stupid):** 避免过度工程。优先选择简单、清晰的解决方案。
- **文档优先:** 任何新的API或重要模块，都必须先有文档或清晰的注释。

## 2.0 版本控制 (Version Control)
- **分支模型:** 采用 Git Flow。`main`为生产分支，`develop`为开发主分支。`feature/`用于新功能开发，`fix/`用于bug修复。
- **Commit规范:** 遵循 Conventional Commits 规范 (e.g., `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `test:`, `chore:`).

## 3.0 测试策略 (Testing Strategy)
- **测试金字塔:** 重点在单元测试，其次是集成测试，最后是端到端(E2E)测试。
- **代码覆盖率:** 核心业务逻辑的单元测试覆盖率不得低于85%。
- **测试驱动开发 (TDD):** 对关键和复杂的业务逻辑，鼓励采用TDD模式。

## 4.0 API设计 (API Design)
- **风格:** 严格遵循 RESTful API 设计规范。
- **版本管理:** API通过URL进行版本控制 (e.g., `/api/v1/...`)。
- **认证:** 所有需保护的端点必须通过JWT进行认证。
- **响应格式:** 成功的响应格式为 `{ "data": { ... } }`，失败的响应格式为 `{ "error": { "code": "...", "message": "..." } }`。

## 5.0 元上下文协议 (MCP)
- **文件操作:** 使用 `/file` 指令，必须明确路径和意图 (CREATE, UPDATE, DELETE)。
- **代码执行:** 使用 `/execute` 指令，必须提供明确的命令和预期的输出验证。
- **规则引用:** 在实现任何功能时，必须在代码注释中明确指出其遵循的`project_rules`具体条款。