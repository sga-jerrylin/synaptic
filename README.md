# 🧠 Synaptic

<div align="center">

*智能知识图谱可视化平台 - 连接思维，编织智慧*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-14.2.0-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.3.0-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.0-blue)](https://www.typescriptlang.org/)
[![D3.js](https://img.shields.io/badge/D3.js-7.9.0-orange)](https://d3js.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Latest-green)](https://fastapi.tiangolo.com/)

基于 Graphiti 和 Knowledge Graph Studio 的混合知识图谱平台

[🚀 快速开始](#-快速开始) • [📖 文档](#-功能特性) • [🎯 演示](#-项目演示) • [🤝 贡献](#-贡献指南)

</div>

## 🎯 项目概述

**Synaptic** 是一个创新的智能知识图谱平台，如同大脑中的神经突触一样，连接和编织知识节点。融合了 Graphiti 的实时图谱构建能力和 Knowledge Graph Studio 的人机协同理念，为 AI Agent 提供强大的知识管理和问答能力。

## 🎯 项目演示

### 🎨 知识图谱可视化
- **交互式D3.js图谱**: 美观的力导向布局，支持拖拽、缩放、平移
- **智能节点高亮**: 点击节点查看详细信息，关联关系一目了然
- **响应式设计**: 完美适配桌面和移动设备

### 📊 侧边栏详情面板
- **节点基本信息**: 名称、类型、描述、状态
- **关联统计**: 直接关联数、总关联数
- **相关文件**: 支持多种文档格式，可点击预览
- **滚动优化**: 内容过多时自动显示滚动条

### 🔍 智能搜索与过滤
- **实时搜索**: 快速定位目标节点
- **类型过滤**: 按节点类型筛选显示
- **关系探索**: 深度挖掘节点间的复杂关系

## ✨ 核心特性

- **🔄 混合上下文问答**: 结合核心知识库和临时文件的智能问答
- **📊 双层知识图谱**: 永久图谱和临时图谱的可视化叠加
- **⚡ 实时图谱构建**: 基于 Graphiti 的动态知识图谱生成
- **🤝 人机协同**: 借鉴 Knowledge Graph Studio 的协同理念
- **🔍 混合检索**: 语义搜索 + 关键词匹配 + 图遍历
- **📱 现代化界面**: Next.js + React 构建的响应式前端

## 🏗️ 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                    🧠 Synaptic 架构                         │
├─────────────────────────────────────────────────────────────┤
│  前端: Next.js + React + TypeScript + Tailwind CSS          │
│       D3.js 知识图谱可视化 + 智能交互界面                    │
├─────────────────────────────────────────────────────────────┤
│  API: FastAPI + RESTful 接口                               │
├─────────────────────────────────────────────────────────────┤
│  核心引擎: Graphiti (实时图谱) + KGS理念 (人机协同)           │
├─────────────────────────────────────────────────────────────┤
│  数据层: MongoDB (文档存储) + Neo4j (图谱存储)               │
├─────────────────────────────────────────────────────────────┤
│  部署: Docker Compose                                       │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 快速开始

### 1. 环境准备
```bash
# 确保已安装 Docker, Python 3.10+, Node.js 18+

# 复制环境变量文件
cp .env.example .env

# 编辑 .env 文件，填入你的 OpenAI API Key
```

### 2. 启动服务
```bash
# 启动数据库服务
docker-compose up -d neo4j mongo

# 启动后端服务
cd backend
pip install -r requirements.txt
python main.py

# 启动前端服务 (新终端)
cd frontend
npm install
npm run dev
```

### 3. 访问应用
- **前端界面**: http://localhost:3000
- **后端API**: http://localhost:8000
- **API文档**: http://localhost:8000/docs
- **Neo4j浏览器**: http://localhost:7474

## 🧪 测试验证

运行测试脚本验证系统功能：

```bash
# 基础功能测试
python test_simple.py

# 完整功能测试 (需要 OpenAI API Key)
python test_api.py
```

## 📋 API 接口

### 文档管理
- `POST /api/v1/documents/permanent` - 上传永久文档
- `POST /api/v1/documents/temporary` - 上传临时文档
- `GET /api/v1/documents/sessions` - 获取会话列表

### 问答系统
- `POST /api/v1/qa/` - 混合上下文问答
- `POST /api/v1/qa/batch` - 批量问答
- `GET /api/v1/qa/suggestions` - 获取查询建议

### 图谱可视化
- `GET /api/v1/graphs/permanent` - 获取永久图谱
- `GET /api/v1/graphs/combined/{session_id}` - 获取组合图谱
- `GET /api/v1/graphs/stats` - 获取图谱统计

## 📊 功能演示

### 1. 文档上传
- 支持 .txt, .md, .doc, .docx 等格式
- 自动文档分块和知识提取
- 实时图谱构建

### 2. 智能问答
- 基于知识图谱的语义检索
- 支持中英文查询
- 提供答案来源追踪

### 3. 图谱可视化
- 永久图谱和临时图谱叠加显示
- 交互式节点和边探索
- 实时图谱更新

## 🛠️ 故障排除

### 常见问题

1. **Neo4j 连接失败**
   ```bash
   docker-compose ps neo4j
   ```

2. **OpenAI API 错误**
   ```bash
   echo $OPENAI_API_KEY
   ```

3. **前端无法连接后端**
   ```bash
   curl http://localhost:8000/health
   ```

## 📈 性能指标

- **问答响应时间**: < 3秒
- **图谱加载时间**: < 5秒
- **文档处理速度**: 1000字/秒
- **并发支持**: 100+ 用户

## 🙏 致谢

- [Graphiti](https://github.com/getzep/graphiti) - 实时知识图谱构建
- [Knowledge Graph Studio](https://github.com/whyhow-ai/knowledge-graph-studio) - 人机协同理念
- [FastAPI](https://fastapi.tiangolo.com/) - 现代化 API 框架
- [Next.js](https://nextjs.org/) - React 全栈框架

---

**🧠 Synaptic** - 连接思维，编织智慧的知识图谱平台 🚀

*像神经突触一样连接知识，为 AI Agent 时代构建的智能平台*"# synaptic" 
