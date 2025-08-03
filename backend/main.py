"""
SGA-CIP 主应用入口
"""

import logging
import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn

from core.hybrid_engine import CIPHybridEngine

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# 全局引擎实例
engine: Optional[CIPHybridEngine] = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    global engine
    
    # 启动时初始化
    logger.info("启动 SGA-CIP 应用...")
    
    # 从环境变量获取配置
    neo4j_uri = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    neo4j_user = os.getenv("NEO4J_USER", "neo4j")
    neo4j_password = os.getenv("NEO4J_PASSWORD", "password")
    mongodb_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/sga_cip")
    
    # 初始化混合引擎
    engine = CIPHybridEngine(
        neo4j_uri=neo4j_uri,
        neo4j_user=neo4j_user,
        neo4j_password=neo4j_password,
        mongodb_uri=mongodb_uri
    )
    
    # 初始化数据库
    result = await engine.initialize()
    if result.success:
        logger.info("SGA-CIP 引擎初始化成功")
    else:
        logger.error(f"SGA-CIP 引擎初始化失败: {result.error}")
    
    yield
    
    # 关闭时清理
    logger.info("关闭 SGA-CIP 应用...")

# 创建 FastAPI 应用
app = FastAPI(
    title="SGA-CIP API",
    description="SGA 上下文智能平台 API",
    version="1.0.0",
    lifespan=lifespan
)

# 添加 CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境中应该限制具体域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_engine() -> CIPHybridEngine:
    """获取引擎实例"""
    if engine is None:
        raise HTTPException(status_code=500, detail="引擎未初始化")
    return engine

# 导入路由
from api.v1 import documents, qa, graphs, models

# 注册路由
app.include_router(documents.router)
app.include_router(qa.router)
app.include_router(graphs.router)
app.include_router(models.router)

@app.get("/")
async def root():
    """根路径"""
    return {
        "message": "欢迎使用 SGA-CIP API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    """健康检查"""
    try:
        engine = get_engine()
        return {
            "status": "healthy",
            "engine_initialized": engine is not None,
            "timestamp": "2025-01-02T10:00:00Z"
        }
    except Exception as e:
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "error": str(e),
                "timestamp": "2025-01-02T10:00:00Z"
            }
        )

if __name__ == "__main__":
    # 开发环境直接运行
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
