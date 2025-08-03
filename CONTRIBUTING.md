# 🤝 Contributing to Synaptic

感谢您对 Synaptic 项目的关注！我们欢迎所有形式的贡献。

## 🎯 贡献方式

### 🐛 报告 Bug
- 使用 [GitHub Issues](https://github.com/sga-jerrylin/synaptic/issues) 报告问题
- 提供详细的复现步骤和环境信息
- 如果可能，请提供截图或错误日志

### 💡 功能建议
- 在 Issues 中提出新功能建议
- 详细描述功能需求和使用场景
- 讨论实现方案的可行性

### 🔧 代码贡献
1. Fork 项目到您的 GitHub 账户
2. 创建功能分支：`git checkout -b feature/amazing-feature`
3. 提交更改：`git commit -m 'Add amazing feature'`
4. 推送分支：`git push origin feature/amazing-feature`
5. 创建 Pull Request

## 📋 开发指南

### 🛠️ 环境设置

#### 前端开发
```bash
cd frontend
npm install
npm run dev
```

#### 后端开发
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

#### 数据库
```bash
docker-compose up -d neo4j mongo
```

### 📝 代码规范

#### TypeScript/React
- 使用 TypeScript 进行类型检查
- 遵循 ESLint 配置
- 组件使用函数式组件和 Hooks
- 使用 Tailwind CSS 进行样式设计

#### Python
- 遵循 PEP 8 代码规范
- 使用类型注解
- 编写单元测试
- 使用 FastAPI 最佳实践

### 🧪 测试

#### 前端测试
```bash
cd frontend
npm run test
npm run test:coverage
```

#### 后端测试
```bash
cd backend
pytest
pytest --cov=.
```

### 📦 提交规范

使用语义化提交信息：

- `feat:` 新功能
- `fix:` 修复 Bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建过程或辅助工具的变动

示例：
```
feat: 添加节点搜索功能
fix: 修复图谱渲染性能问题
docs: 更新 API 文档
```

## 🎨 设计原则

### 用户体验
- 界面简洁直观
- 交互响应迅速
- 支持键盘快捷键
- 移动端友好

### 技术架构
- 模块化设计
- 可扩展性
- 性能优化
- 安全性

### 代码质量
- 可读性优先
- 适当的注释
- 单一职责原则
- DRY（Don't Repeat Yourself）

## 🚀 发布流程

### 版本号规范
遵循 [Semantic Versioning](https://semver.org/)：
- `MAJOR.MINOR.PATCH`
- 主版本号：不兼容的 API 修改
- 次版本号：向下兼容的功能性新增
- 修订号：向下兼容的问题修正

### 发布步骤
1. 更新版本号
2. 更新 CHANGELOG.md
3. 创建 Git 标签
4. 发布 GitHub Release
5. 部署到生产环境

## 📞 联系方式

- **GitHub Issues**: 技术问题和功能建议
- **Email**: [项目邮箱]
- **Discord**: [社区链接]

## 📄 许可证

通过贡献代码，您同意您的贡献将在 [MIT License](LICENSE) 下授权。

---

再次感谢您的贡献！🙏

**🧠 Synaptic Team**
