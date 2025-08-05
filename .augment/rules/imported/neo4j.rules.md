---
type: "agent_requested"
description: "Example description"
---
# Project Rules: Neo4j

- **驱动:** 使用官方的`neo4j-python-driver`。
- **数据模型:**
    - **节点 (Node):** 标签命名采用大驼峰 (e.g., `Document`, `Entity`, `Concept`)。
    - **关系 (Relationship):** 类型命名采用大写下划线 (e.g., `HAS_ENTITY`, `IS_RELATED_TO`)。
    - **属性 (Property):** 命名采用小驼峰 (e.g., `sourceUrl`, `createdAt`)。
- **查询语言:** Cypher查询语句必须参数化，以防止注入攻击。复杂的查询应封装在专门的函数中。