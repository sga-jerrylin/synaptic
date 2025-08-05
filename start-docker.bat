@echo off
chcp 65001 >nul

REM SGA-CIP Docker 启动脚本 (Windows)
echo 🚀 启动 SGA-CIP Docker 环境...

REM 检查 Docker 是否安装
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker 未安装，请先安装 Docker Desktop
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose 未安装，请先安装 Docker Compose
    pause
    exit /b 1
)

REM 创建必要的 Docker volumes
echo 📦 创建 Docker volumes...
docker volume create sga-cip_neo4j_data >nul 2>&1
docker volume create sga-cip_neo4j_logs >nul 2>&1
docker volume create sga-cip_mongo_data >nul 2>&1

REM 检查环境变量文件
if not exist .env (
    echo ⚙️  创建环境变量文件...
    (
        echo # LLM API Keys ^(请填入您的API密钥^)
        echo OPENAI_API_KEY=your_openai_api_key_here
        echo DEEPSEEK_API_KEY=your_deepseek_api_key_here
        echo JINA_API_KEY=your_jina_api_key_here
        echo.
        echo # 数据库配置
        echo NEO4J_URI=bolt://neo4j:7687
        echo NEO4J_USER=neo4j
        echo NEO4J_PASSWORD=password
        echo MONGODB_URI=mongodb://mongo:27017/sga_cip
    ) > .env
    echo 📝 已创建 .env 文件，请编辑并填入您的API密钥
)

REM 停止现有容器
echo 🛑 停止现有容器...
docker-compose down

REM 构建并启动服务
echo 🔨 构建并启动服务...
docker-compose up --build -d

REM 等待服务启动
echo ⏳ 等待服务启动...
timeout /t 10 /nobreak >nul

REM 检查服务状态
echo 🔍 检查服务状态...
docker-compose ps

REM 等待后端服务就绪
echo ⏳ 等待后端服务就绪...
set /a count=0
:wait_backend
set /a count+=1
curl -s http://localhost:8000/health >nul 2>&1
if errorlevel 1 (
    if %count% lss 30 (
        echo    等待后端服务启动... ^(%count%/30^)
        timeout /t 2 /nobreak >nul
        goto wait_backend
    ) else (
        echo ⚠️  后端服务启动超时，请检查日志
    )
) else (
    echo ✅ 后端服务已就绪
)

REM 等待前端服务就绪
echo ⏳ 等待前端服务就绪...
set /a count=0
:wait_frontend
set /a count+=1
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    if %count% lss 30 (
        echo    等待前端服务启动... ^(%count%/30^)
        timeout /t 2 /nobreak >nul
        goto wait_frontend
    ) else (
        echo ⚠️  前端服务启动超时，请检查日志
    )
) else (
    echo ✅ 前端服务已就绪
)

REM 显示服务信息
echo.
echo 🎉 SGA-CIP 服务启动完成！
echo.
echo 📊 服务地址：
echo    前端界面: http://localhost:3000
echo    后端API:  http://localhost:8000
echo    API文档:  http://localhost:8000/docs
echo    Neo4j:    http://localhost:7474 ^(用户名: neo4j, 密码: password^)
echo    MongoDB:  mongodb://localhost:27017
echo.
echo 🧪 测试功能：
echo    文档分析: http://localhost:3000/analysis
echo    功能测试: http://localhost:3000/test-analysis
echo.
echo 🔧 管理命令：
echo    查看日志: docker-compose logs -f
echo    停止服务: docker-compose down
echo    重启服务: docker-compose restart
echo.

REM 运行测试脚本
if exist test_analysis.py (
    echo 🧪 运行功能测试...
    python test_analysis.py
)

echo ✨ 启动完成！请访问 http://localhost:3000/analysis 体验文档分析功能
echo.
echo 按任意键退出...
pause >nul
