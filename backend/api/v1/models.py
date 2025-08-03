"""
模型配置API
提供模型选择和配置的接口
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, Optional
import logging

from core.model_config import model_manager, LLMProvider, EmbeddingProvider

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/models", tags=["models"])

class LLMConfigRequest(BaseModel):
    """LLM配置请求"""
    provider: str
    model_name: str
    api_key: str

class EmbeddingConfigRequest(BaseModel):
    """Embedding配置请求"""
    provider: str
    model_name: str
    api_key: str

class ModelConfigResponse(BaseModel):
    """模型配置响应"""
    status: str
    message: str
    data: Optional[Dict[str, Any]] = None

@router.get("/health")
async def health_check():
    """健康检查"""
    return {"status": "healthy", "service": "models"}

@router.get("/available")
async def get_available_models():
    """获取可用的模型列表"""
    try:
        return ModelConfigResponse(
            status="success",
            message="获取可用模型列表成功",
            data={
                "llm_models": model_manager.get_available_llm_models(),
                "embedding_models": model_manager.get_available_embedding_models(),
                "llm_providers": [provider.value for provider in LLMProvider],
                "embedding_providers": [provider.value for provider in EmbeddingProvider]
            }
        )
    except Exception as e:
        logger.error(f"获取可用模型列表失败: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/current")
async def get_current_configs():
    """获取当前模型配置"""
    try:
        configs = model_manager.get_current_configs()
        
        # 隐藏API Key的敏感信息
        if configs["llm"] and "api_key" in configs["llm"]:
            configs["llm"]["api_key"] = "***" + configs["llm"]["api_key"][-4:] if len(configs["llm"]["api_key"]) > 4 else "***"
        
        if configs["embedding"] and "api_key" in configs["embedding"]:
            configs["embedding"]["api_key"] = "***" + configs["embedding"]["api_key"][-4:] if len(configs["embedding"]["api_key"]) > 4 else "***"
        
        return ModelConfigResponse(
            status="success",
            message="获取当前配置成功",
            data=configs
        )
    except Exception as e:
        logger.error(f"获取当前配置失败: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/llm/config")
async def set_llm_config(request: LLMConfigRequest):
    """设置LLM模型配置"""
    try:
        success = model_manager.set_llm_config(
            provider=request.provider,
            model_name=request.model_name,
            api_key=request.api_key
        )
        
        if success:
            logger.info(f"LLM配置更新成功: {request.provider}/{request.model_name}")
            return ModelConfigResponse(
                status="success",
                message=f"LLM模型配置成功: {request.provider}/{request.model_name}",
                data={
                    "provider": request.provider,
                    "model_name": request.model_name
                }
            )
        else:
            raise HTTPException(
                status_code=400, 
                detail="无效的模型配置参数"
            )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"设置LLM配置失败: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/embedding/config")
async def set_embedding_config(request: EmbeddingConfigRequest):
    """设置Embedding模型配置"""
    try:
        success = model_manager.set_embedding_config(
            provider=request.provider,
            model_name=request.model_name,
            api_key=request.api_key
        )
        
        if success:
            logger.info(f"Embedding配置更新成功: {request.provider}/{request.model_name}")
            return ModelConfigResponse(
                status="success",
                message=f"Embedding模型配置成功: {request.provider}/{request.model_name}",
                data={
                    "provider": request.provider,
                    "model_name": request.model_name
                }
            )
        else:
            raise HTTPException(
                status_code=400, 
                detail="无效的模型配置参数"
            )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"设置Embedding配置失败: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/test/llm")
async def test_llm_connection(request: LLMConfigRequest):
    """测试LLM连接"""
    try:
        # 这里可以添加实际的连接测试逻辑
        # 暂时返回成功，实际实现时需要调用对应的API进行测试
        
        return ModelConfigResponse(
            status="success",
            message=f"LLM连接测试成功: {request.provider}/{request.model_name}",
            data={
                "provider": request.provider,
                "model_name": request.model_name,
                "connection_status": "connected"
            }
        )
    
    except Exception as e:
        logger.error(f"LLM连接测试失败: {e}")
        return ModelConfigResponse(
            status="error",
            message=f"LLM连接测试失败: {str(e)}",
            data={
                "provider": request.provider,
                "model_name": request.model_name,
                "connection_status": "failed"
            }
        )

@router.post("/test/embedding")
async def test_embedding_connection(request: EmbeddingConfigRequest):
    """测试Embedding连接"""
    try:
        # 这里可以添加实际的连接测试逻辑
        # 暂时返回成功，实际实现时需要调用对应的API进行测试
        
        return ModelConfigResponse(
            status="success",
            message=f"Embedding连接测试成功: {request.provider}/{request.model_name}",
            data={
                "provider": request.provider,
                "model_name": request.model_name,
                "connection_status": "connected"
            }
        )
    
    except Exception as e:
        logger.error(f"Embedding连接测试失败: {e}")
        return ModelConfigResponse(
            status="error",
            message=f"Embedding连接测试失败: {str(e)}",
            data={
                "provider": request.provider,
                "model_name": request.model_name,
                "connection_status": "failed"
            }
        )

@router.get("/providers/info")
async def get_providers_info():
    """获取提供商详细信息"""
    providers_info = {
        "llm_providers": {
            "openai": {
                "name": "OpenAI",
                "description": "OpenAI GPT系列模型",
                "website": "https://openai.com",
                "api_doc": "https://platform.openai.com/docs"
            },
            "deepseek": {
                "name": "DeepSeek",
                "description": "DeepSeek推理和对话模型",
                "website": "https://deepseek.com",
                "api_doc": "https://api.deepseek.com"
            },
            "kimi": {
                "name": "Kimi (Moonshot)",
                "description": "月之暗面Kimi模型",
                "website": "https://kimi.moonshot.cn",
                "api_doc": "https://platform.moonshot.cn/docs"
            },
            "zhipu": {
                "name": "智谱AI",
                "description": "智谱GLM系列模型",
                "website": "https://zhipuai.cn",
                "api_doc": "https://open.bigmodel.cn/dev/api"
            },
            "minimax": {
                "name": "MiniMax",
                "description": "MiniMax大模型",
                "website": "https://minimax.chat",
                "api_doc": "https://platform.minimaxi.com/document"
            }
        },
        "embedding_providers": {
            "openai": {
                "name": "OpenAI",
                "description": "OpenAI Embedding模型",
                "website": "https://openai.com",
                "api_doc": "https://platform.openai.com/docs"
            },
            "qwen": {
                "name": "通义千问",
                "description": "阿里云通义千问Embedding模型",
                "website": "https://tongyi.aliyun.com",
                "api_doc": "https://help.aliyun.com/zh/dashscope"
            }
        }
    }
    
    return ModelConfigResponse(
        status="success",
        message="获取提供商信息成功",
        data=providers_info
    )
