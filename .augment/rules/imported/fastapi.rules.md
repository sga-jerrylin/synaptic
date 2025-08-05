---
type: "agent_requested"
description: "Example description"
---
# Project Rules: FastAPI

- **依赖注入:** 充分利用FastAPI的依赖注入系统来管理数据库连接、认证等。
- **数据模型:** 所有API的请求体和响应体都必须使用Pydantic模型进行定义，确保强类型和自动文档生成。
- **异步优先:** 尽可能使用`async`/`await`来处理I/O密集型任务，如数据库查询和外部API调用。
- **路由组织:** 使用`APIRouter`将不同业务逻辑的路由进行模块化拆分。
- **配置管理:** 使用Pydantic的`BaseSettings`从环境变量加载配置，严禁硬编码。