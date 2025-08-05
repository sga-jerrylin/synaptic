---
type: "agent_requested"
description: "Example description"
---
# PRD: SGA 上下文智能平台 (CIP) V1.0

**1.0 概述 (Overview)**

* **1.1 项目背景:** 为了奠定SGA在AI Agent领域的核心技术优势，我们需要一个能深度理解、管理和应用动态上下文的内部平台。本项目旨在融合`Graphiti`的动态引擎理念和`Knowledge Graph Studio`的人机协同思想，打造一个集数据处理、智能问答和知识图谱可视化于一体的上下文智能平台（CIP）。
* **1.2 项目目标:**
    * **P0:** 实现对核心数据库和临时文件的混合上下文问答能力。
    * **P0:** 提供长期知识图谱和临时知识图谱的可视化界面。
    * **P1:** 建立一套可扩展的、规则驱动的知识提取和关联框架。
* **1.3 范围:**
    * **V1.0 范围内:** 支持PDF, TXT, Markdown文件的上传、处理与问答；提供知识图谱的交互式可视化。
    * **V1.0 范围外:** 多用户权限管理、复杂的实体关系手动编辑、对外开放API。

**2.0 技术栈 (Technology Stack)**

* **后端:** FastAPI
* **数据库:** MongoDB, Neo4j
* **前端:** Next.js, React Flow
* **容器化:** Docker

**3.0 功能需求 (Functional Requirements)**

| 模块 | 功能点ID | 用户故事 | 优先级 |
| :--- | :--- | :--- | :--- |
| **数据管理** | F-01 | 作为用户，我希望能上传文档（PDF, TXT）到平台，建立一个**核心知识库**。 | **P0** |
| | F-02 | 作为用户，我希望能上传一个**临时文件**，它只在当前会话中有效，关闭页面后即销毁。 | **P0** |
| **智能问答** | F-03 | 作为用户，我可以只针对**核心知识库**的内容进行提问，并得到答案。 | **P0** |
| | F-04 | 作为用户，当上传了临时文件后，我可以提一个问题，系统会**结合核心知识库和临时文件**的内容，给出一个综合性的答案。 | **P0** |
| **图谱可视化** | F-05 | 作为用户，我可以在一个专门的界面上，看到由我的**核心知识库**生成的知识图谱。 | **P0** |
| | F-06 | 在图谱界面，我可以拖动节点、缩放画布、点击节点查看其详细信息。 | **P1** |
| | F-07 | 当我上传临时文件后，这个文件生成的**临时知识图谱**会以不同的样式（如虚线、半透明）**叠加**在核心知识图谱上。 | **P0** |

**4.0 API接口草案 (API Draft)**

* `POST /api/v1/documents/permanent`: 上传文档，存入核心库。
* `POST /api/v1/documents/temporary`: 上传临时文档，返回一个会话ID。
* `POST /api/v1/qa`: 提问接口。请求体包含`query`和可选的`session_id`。
* `GET /api/v1/graph/permanent`: 获取核心知识图谱的节点和边数据。
* `GET /api/v1/graph/temporary/{session_id}`: 获取指定会话的临时知识图谱数据。

**5.0 数据模型草案 (Data Model Draft)**

* **MongoDB (`documents` collection):**
    ```json
    {
      "_id": "ObjectId",
      "fileName": "string",
      "content": "string",
      "status": "string (raw, processed)",
      "isTemporary": "boolean",
      "createdAt": "datetime"
    }
    ```
* **Neo4j (Node & Relationship):**
    * **Node:** `(:Entity {name: 'string', type: 'string'})`, `(:Document {fileName: 'string'})`
    * **Relationship:** `[:APPEARS_IN]`, `[:RELATED_TO]`

**6.0 非功能性需求 (Non-Functional Requirements)**

* **性能:** 问答API（无临时文件）的P95响应时间应小于3秒。图谱加载时间应小于5秒。
* **可用性:** UI界面应简洁直观，核心操作路径不超过3次点击。
* **安全性:** 所有API调用需通过内部认证。

**7.0 验收标准 (Acceptance Criteria)**

* **AC-01:** 成功上传一个PDF文件，1分钟内可在核心知识库中提问并获得基于该PDF内容的回答。
* **AC-02:** 成功上传一个TXT临时文件，提出的问题能同时返回核心库和该TXT文件中的信息。
* **AC-03:** 核心知识图谱界面能正确渲染出至少包含10个实体节点的图谱。
* **AC-04:** 上传临时文件后，图谱界面能出现不同样式的临时节点，并与核心图谱中的节点产生关联。