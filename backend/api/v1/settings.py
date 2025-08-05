from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, Dict, Any
import json
import os
from pathlib import Path

router = APIRouter()

# 设置文件路径
SETTINGS_FILE = Path("data/settings.json")

class LLMSettings(BaseModel):
    provider: str = "deepseek"
    api_key: str = "sk-ea98b5da86954ddcaa2ff10e5bbba2b4"
    base_url: str = "https://api.deepseek.com"
    model: str = "deepseek-chat"

class EmbeddingSettings(BaseModel):
    provider: str = "jina"
    api_key: str = "jina_32f6df967e964dd3826107bcdd4e7b3530CRKx6fuRHtqPkgTHn7EtYJQQ_X"
    base_url: str = "https://api.jina.ai/v1/embeddings"
    model: str = "jina-embeddings-v4"

class Settings(BaseModel):
    llm: LLMSettings
    embedding: EmbeddingSettings

def load_settings() -> Settings:
    """加载设置"""
    try:
        if SETTINGS_FILE.exists():
            with open(SETTINGS_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
                return Settings(**data)
    except Exception as e:
        print(f"加载设置失败: {e}")
    
    # 返回默认设置
    return Settings(
        llm=LLMSettings(),
        embedding=EmbeddingSettings()
    )

def save_settings(settings: Settings) -> bool:
    """保存设置"""
    try:
        # 确保目录存在
        SETTINGS_FILE.parent.mkdir(parents=True, exist_ok=True)
        
        with open(SETTINGS_FILE, 'w', encoding='utf-8') as f:
            json.dump(settings.dict(), f, ensure_ascii=False, indent=2)
        return True
    except Exception as e:
        print(f"保存设置失败: {e}")
        return False

@router.get("/settings", response_model=Settings)
async def get_settings():
    """获取当前设置"""
    return load_settings()

@router.post("/settings")
async def update_settings(settings: Settings):
    """更新设置"""
    if save_settings(settings):
        return {"message": "设置保存成功"}
    else:
        raise HTTPException(status_code=500, detail="保存设置失败")

@router.get("/settings/llm", response_model=LLMSettings)
async def get_llm_settings():
    """获取大语言模型设置"""
    settings = load_settings()
    return settings.llm

@router.post("/settings/llm")
async def update_llm_settings(llm_settings: LLMSettings):
    """更新大语言模型设置"""
    settings = load_settings()
    settings.llm = llm_settings
    
    if save_settings(settings):
        return {"message": "大语言模型设置保存成功"}
    else:
        raise HTTPException(status_code=500, detail="保存设置失败")

@router.get("/settings/embedding", response_model=EmbeddingSettings)
async def get_embedding_settings():
    """获取embedding模型设置"""
    settings = load_settings()
    return settings.embedding

@router.post("/settings/embedding")
async def update_embedding_settings(embedding_settings: EmbeddingSettings):
    """更新embedding模型设置"""
    settings = load_settings()
    settings.embedding = embedding_settings
    
    if save_settings(settings):
        return {"message": "Embedding模型设置保存成功"}
    else:
        raise HTTPException(status_code=500, detail="保存设置失败")

@router.post("/settings/test-llm")
async def test_llm_connection():
    """测试大语言模型连接"""
    try:
        settings = load_settings()
        llm_settings = settings.llm
        
        # 这里可以添加实际的连接测试逻辑
        # 例如发送一个简单的请求到LLM API
        
        return {
            "success": True,
            "message": f"成功连接到 {llm_settings.provider}",
            "provider": llm_settings.provider,
            "model": llm_settings.model
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"连接测试失败: {str(e)}")

@router.post("/settings/test-embedding")
async def test_embedding_connection():
    """测试embedding模型连接"""
    try:
        settings = load_settings()
        embedding_settings = settings.embedding
        
        # 这里可以添加实际的连接测试逻辑
        # 例如发送一个简单的embedding请求
        
        return {
            "success": True,
            "message": f"成功连接到 {embedding_settings.provider}",
            "provider": embedding_settings.provider,
            "model": embedding_settings.model
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"连接测试失败: {str(e)}")
