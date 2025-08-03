# 🧠 Synaptic 部署指南

## 🚀 GitHub 仓库创建和推送

### 1. 创建 GitHub 仓库

1. 访问 [GitHub](https://github.com/new)
2. 仓库名称：`synaptic`
3. 描述：`🧠 Synaptic - 智能知识图谱可视化平台，连接思维，编织智慧`
4. 设置为 Public
5. 不要初始化 README（我们已经有了）
6. 点击 "Create repository"

### 2. 本地 Git 初始化和推送

在项目根目录执行以下命令：

```bash
# 初始化 Git 仓库
git init

# 添加所有文件
git add .

# 创建第一次提交
git commit -m "🧠 Initial commit: Synaptic - 智能知识图谱可视化平台

✨ Features:
- 🎨 Beautiful D3.js knowledge graph visualization  
- 🔍 Interactive node selection and sidebar details
- 📱 Responsive design with Tailwind CSS
- 🚀 Next.js + React + TypeScript frontend
- ⚡ FastAPI backend with MongoDB + Neo4j
- 🤖 AI-powered knowledge management
- 📊 Real-time graph updates and filtering

🎯 Core Capabilities:
- Knowledge graph construction and visualization
- Document upload and processing  
- Intelligent Q&A system
- Node relationship mapping
- Temporary and core node management
- File association and preview

🛠️ Tech Stack:
- Frontend: Next.js, React, TypeScript, D3.js, Tailwind CSS
- Backend: FastAPI, Python
- Database: MongoDB, Neo4j  
- Deployment: Docker Compose

🧠 Synaptic - Connecting minds, weaving wisdom"

# 添加远程仓库（替换为你的用户名）
git remote add origin https://github.com/sga-jerrylin/synaptic.git

# 推送到 GitHub
git push -u origin main
```

### 3. 后续推送

```bash
# 添加更改
git add .

# 提交更改
git commit -m "描述你的更改"

# 推送到 GitHub
git push
```

## 🐳 Docker 部署

### 启动完整系统

```bash
# 启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

### 访问地址

- **前端界面**: http://localhost:3002
- **API 文档**: http://localhost:8001/docs
- **Neo4j 浏览器**: http://localhost:7474
- **MongoDB**: localhost:27017

## 🔧 开发模式

### 前端开发

```bash
cd frontend
npm install
npm run dev
```

### 后端开发

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

## 📝 版本标签

建议为重要版本创建标签：

```bash
# 创建标签
git tag -a v1.0.0 -m "🎉 Synaptic v1.0.0 - Initial Release"

# 推送标签
git push origin v1.0.0
```

## 🎯 下一步计划

1. **功能增强**
   - [ ] 添加更多图谱布局算法
   - [ ] 实现节点搜索和过滤
   - [ ] 添加导出功能

2. **性能优化**  
   - [ ] 大规模图谱渲染优化
   - [ ] 数据库查询优化
   - [ ] 缓存机制

3. **用户体验**
   - [ ] 添加用户指南
   - [ ] 键盘快捷键
   - [ ] 主题切换

---

**🧠 Synaptic** - 连接思维，编织智慧的知识图谱平台 🚀
