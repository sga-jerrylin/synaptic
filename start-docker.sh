#!/bin/bash

# SGA-CIP Docker 启动脚本
echo "🚀 启动 SGA-CIP Docker 环境..."

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

# 创建必要的 Docker volumes
echo "📦 创建 Docker volumes..."
docker volume create sga-cip_neo4j_data 2>/dev/null || true
docker volume create sga-cip_neo4j_logs 2>/dev/null || true
docker volume create sga-cip_mongo_data 2>/dev/null || true

# 检查环境变量文件
if [ ! -f .env ]; then
    echo "⚙️  创建环境变量文件..."
    cat > .env << EOF
# LLM API Keys (请填入您的API密钥)
OPENAI_API_KEY=your_openai_api_key_here
DEEPSEEK_API_KEY=your_deepseek_api_key_here
JINA_API_KEY=your_jina_api_key_here

# 数据库配置
NEO4J_URI=bolt://neo4j:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password
MONGODB_URI=mongodb://mongo:27017/sga_cip
EOF
    echo "📝 已创建 .env 文件，请编辑并填入您的API密钥"
fi

# 停止现有容器
echo "🛑 停止现有容器..."
docker-compose down

# 构建并启动服务
echo "🔨 构建并启动服务..."
docker-compose up --build -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

# 等待后端服务就绪
echo "⏳ 等待后端服务就绪..."
for i in {1..30}; do
    if curl -s http://localhost:8000/health > /dev/null; then
        echo "✅ 后端服务已就绪"
        break
    fi
    echo "   等待后端服务启动... ($i/30)"
    sleep 2
done

# 等待前端服务就绪
echo "⏳ 等待前端服务就绪..."
for i in {1..30}; do
    if curl -s http://localhost:3000 > /dev/null; then
        echo "✅ 前端服务已就绪"
        break
    fi
    echo "   等待前端服务启动... ($i/30)"
    sleep 2
done

# 显示服务信息
echo ""
echo "🎉 SGA-CIP 服务启动完成！"
echo ""
echo "📊 服务地址："
echo "   前端界面: http://localhost:3000"
echo "   后端API:  http://localhost:8000"
echo "   API文档:  http://localhost:8000/docs"
echo "   Neo4j:    http://localhost:7474 (用户名: neo4j, 密码: password)"
echo "   MongoDB:  mongodb://localhost:27017"
echo ""
echo "🧪 测试功能："
echo "   文档分析: http://localhost:3000/analysis"
echo "   功能测试: http://localhost:3000/test-analysis"
echo ""
echo "🔧 管理命令："
echo "   查看日志: docker-compose logs -f"
echo "   停止服务: docker-compose down"
echo "   重启服务: docker-compose restart"
echo ""

# 运行测试脚本
if [ -f "test_analysis.py" ]; then
    echo "🧪 运行功能测试..."
    python3 test_analysis.py
fi

echo "✨ 启动完成！请访问 http://localhost:3000/analysis 体验文档分析功能"
