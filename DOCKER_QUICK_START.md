# Docker 快速启动指南

## 🚀 一键启动

### Windows 用户
```bash
start-docker.bat
```

### Linux/Mac 用户
```bash
chmod +x start-docker.sh
./start-docker.sh
```

## 📋 手动启动步骤

### 1. 准备环境变量
```bash
# 复制环境变量模板
cp .env.docker .env

# 编辑环境变量文件，填入您的API密钥
# 至少需要配置 DEEPSEEK_API_KEY
```

### 2. 创建Docker卷
```bash
docker volume create sga-cip_neo4j_data
docker volume create sga-cip_neo4j_logs
docker volume create sga-cip_mongo_data
```

### 3. 启动服务
```bash
# 构建并启动所有服务
docker-compose up --build -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

### 4. 健康检查
```bash
# 运行健康检查脚本
python docker-health-check.py

# 或手动检查
curl http://localhost:8000/health
curl http://localhost:3000
```

## 🌐 服务地址

| 服务 | 地址 | 说明 |
|------|------|------|
| 前端界面 | http://localhost:3000 | 主要用户界面 |
| 文档分析 | http://localhost:3000/analysis | 文档分析功能 |
| 功能测试 | http://localhost:3000/test-analysis | 自动化测试页面 |
| 后端API | http://localhost:8000 | REST API服务 |
| API文档 | http://localhost:8000/docs | Swagger文档 |
| Neo4j | http://localhost:7474 | 图数据库管理界面 |
| MongoDB | mongodb://localhost:27017 | 文档数据库 |

## 🧪 功能测试

### 自动化测试
```bash
# 运行完整的功能测试
python test_analysis.py

# 运行Docker环境检查
python docker-health-check.py
```

### 手动测试
1. 访问 http://localhost:3000/analysis
2. 上传测试文档（PDF、Word或文本文件）
3. 查看实体提取结果
4. 查看知识图谱
5. 尝试基于文档的问答

## 🔧 管理命令

### 查看状态
```bash
# 查看所有容器状态
docker-compose ps

# 查看特定服务日志
docker-compose logs cip-backend
docker-compose logs cip-frontend
docker-compose logs neo4j
docker-compose logs mongo
```

### 重启服务
```bash
# 重启所有服务
docker-compose restart

# 重启特定服务
docker-compose restart cip-backend
docker-compose restart cip-frontend
```

### 停止服务
```bash
# 停止所有服务
docker-compose down

# 停止并删除卷（谨慎使用）
docker-compose down -v
```

### 重新构建
```bash
# 重新构建并启动
docker-compose up --build -d

# 强制重新构建
docker-compose build --no-cache
docker-compose up -d
```

## 🐛 故障排除

### 常见问题

1. **端口被占用**
   ```bash
   # 检查端口占用
   netstat -tulpn | grep :8000
   netstat -tulpn | grep :3000
   
   # 修改docker-compose.yml中的端口映射
   ```

2. **容器启动失败**
   ```bash
   # 查看详细错误日志
   docker-compose logs cip-backend
   
   # 检查环境变量配置
   cat .env
   ```

3. **数据库连接失败**
   ```bash
   # 检查数据库容器状态
   docker-compose ps neo4j mongo
   
   # 重启数据库服务
   docker-compose restart neo4j mongo
   ```

4. **API密钥配置问题**
   ```bash
   # 检查环境变量
   docker-compose exec cip-backend env | grep API_KEY
   
   # 重新配置.env文件后重启
   docker-compose restart cip-backend
   ```

### 清理环境
```bash
# 停止所有服务
docker-compose down

# 删除所有容器和网络
docker-compose down --remove-orphans

# 删除所有镜像（谨慎使用）
docker-compose down --rmi all

# 清理Docker系统
docker system prune -f
```

## 📊 性能优化

### 资源配置
在 `docker-compose.yml` 中可以调整资源限制：
```yaml
services:
  cip-backend:
    deploy:
      resources:
        limits:
          memory: 2G
          cpus: '1.0'
```

### 数据持久化
确保重要数据持久化：
- Neo4j数据: `sga-cip_neo4j_data`
- MongoDB数据: `sga-cip_mongo_data`
- 应用日志: `sga-cip_neo4j_logs`

## 🔒 安全注意事项

1. **生产环境部署**
   - 修改默认密码
   - 配置防火墙规则
   - 使用HTTPS
   - 限制CORS源

2. **API密钥安全**
   - 不要将.env文件提交到版本控制
   - 定期轮换API密钥
   - 使用环境变量管理工具

3. **数据库安全**
   - 修改默认用户名密码
   - 启用认证
   - 配置网络访问控制

---

**需要帮助？** 运行 `python docker-health-check.py` 进行诊断，或查看详细日志 `docker-compose logs -f`
