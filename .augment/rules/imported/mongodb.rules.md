---
type: "agent_requested"
description: "Example description"
---
# Project Rules: MongoDB

- **连接管理:** 使用`motor`作为异步驱动。应用启动时建立连接池，关闭时优雅断开。
- **数据建模:** 虽然灵活，但集合(Collection)的设计应有初步模式。对于频繁查询的字段，必须建立索引。
- **数据访问层:** 创建一个清晰的存储库模式（Repository Pattern），将数据库操作与业务逻辑解耦。