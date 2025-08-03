"""
模型配置管理
支持多种LLM和Embedding模型的配置和切换
"""

import os
from typing import Dict, Any, Optional
from enum import Enum
from pydantic import BaseModel

class LLMProvider(str, Enum):
    """LLM提供商枚举"""
    OPENAI = "openai"
    DEEPSEEK = "deepseek"
    KIMI = "kimi"
    ZHIPU = "zhipu"
    MINIMAX = "minimax"

class EmbeddingProvider(str, Enum):
    """Embedding提供商枚举"""
    OPENAI = "openai"
    QWEN = "qwen"

class ModelConfig(BaseModel):
    """模型配置基类"""
    provider: str
    model_name: str
    api_key: str
    base_url: Optional[str] = None
    max_tokens: Optional[int] = None
    temperature: Optional[float] = None

class LLMConfig(ModelConfig):
    """LLM模型配置"""
    max_tokens: int = 4000
    temperature: float = 0.7

class EmbeddingConfig(ModelConfig):
    """Embedding模型配置"""
    dimensions: Optional[int] = None

# 预定义的模型配置
LLM_MODELS = {
    LLMProvider.OPENAI: {
        "gpt-4": {
            "model_name": "gpt-4",
            "base_url": "https://api.openai.com/v1",
            "max_tokens": 4000,
            "temperature": 0.7
        },
        "gpt-3.5-turbo": {
            "model_name": "gpt-3.5-turbo",
            "base_url": "https://api.openai.com/v1",
            "max_tokens": 4000,
            "temperature": 0.7
        }
    },
    LLMProvider.DEEPSEEK: {
        "deepseek-chat": {
            "model_name": "deepseek-chat",
            "base_url": "https://api.deepseek.com/v1",
            "max_tokens": 4000,
            "temperature": 0.7
        },
        "deepseek-reasoner": {
            "model_name": "deepseek-reasoner",
            "base_url": "https://api.deepseek.com/v1",
            "max_tokens": 4000,
            "temperature": 0.7
        }
    },
    LLMProvider.KIMI: {
        "moonshot-v1-8k": {
            "model_name": "moonshot-v1-8k",
            "base_url": "https://api.moonshot.cn/v1",
            "max_tokens": 4000,
            "temperature": 0.3
        },
        "moonshot-v1-32k": {
            "model_name": "moonshot-v1-32k",
            "base_url": "https://api.moonshot.cn/v1",
            "max_tokens": 4000,
            "temperature": 0.3
        },
        "moonshot-v1-128k": {
            "model_name": "moonshot-v1-128k",
            "base_url": "https://api.moonshot.cn/v1",
            "max_tokens": 4000,
            "temperature": 0.3
        }
    },
    LLMProvider.ZHIPU: {
        "glm-4": {
            "model_name": "glm-4",
            "base_url": "https://open.bigmodel.cn/api/paas/v4",
            "max_tokens": 4000,
            "temperature": 0.7
        },
        "glm-4-plus": {
            "model_name": "glm-4-plus",
            "base_url": "https://open.bigmodel.cn/api/paas/v4",
            "max_tokens": 4000,
            "temperature": 0.7
        }
    },
    LLMProvider.MINIMAX: {
        "MiniMax-M1": {
            "model_name": "MiniMax-M1",
            "base_url": "https://api.minimaxi.com/v1",
            "max_tokens": 4000,
            "temperature": 0.7
        },
        "MiniMax-Text-01": {
            "model_name": "MiniMax-Text-01",
            "base_url": "https://api.minimaxi.com/v1",
            "max_tokens": 4000,
            "temperature": 0.7
        }
    }
}

EMBEDDING_MODELS = {
    EmbeddingProvider.OPENAI: {
        "text-embedding-ada-002": {
            "model_name": "text-embedding-ada-002",
            "base_url": "https://api.openai.com/v1",
            "dimensions": 1536
        },
        "text-embedding-3-small": {
            "model_name": "text-embedding-3-small",
            "base_url": "https://api.openai.com/v1",
            "dimensions": 1536
        },
        "text-embedding-3-large": {
            "model_name": "text-embedding-3-large",
            "base_url": "https://api.openai.com/v1",
            "dimensions": 3072
        }
    },
    EmbeddingProvider.QWEN: {
        "text-embedding-v4": {
            "model_name": "text-embedding-v4",
            "base_url": "https://dashscope.aliyuncs.com/compatible-mode/v1",
            "dimensions": 1024
        },
        "text-embedding-v3": {
            "model_name": "text-embedding-v3",
            "base_url": "https://dashscope.aliyuncs.com/compatible-mode/v1",
            "dimensions": 1024
        }
    }
}

class ModelManager:
    """模型管理器"""
    
    def __init__(self):
        self.current_llm_config: Optional[LLMConfig] = None
        self.current_embedding_config: Optional[EmbeddingConfig] = None
        self._load_default_configs()
    
    def _load_default_configs(self):
        """加载默认配置"""
        # 默认使用OpenAI模型
        openai_api_key = os.getenv("OPENAI_API_KEY", "sk-your-openai-api-key-here")
        
        self.current_llm_config = LLMConfig(
            provider=LLMProvider.OPENAI,
            model_name="gpt-3.5-turbo",
            api_key=openai_api_key,
            base_url="https://api.openai.com/v1",
            max_tokens=4000,
            temperature=0.7
        )
        
        self.current_embedding_config = EmbeddingConfig(
            provider=EmbeddingProvider.OPENAI,
            model_name="text-embedding-ada-002",
            api_key=openai_api_key,
            base_url="https://api.openai.com/v1",
            dimensions=1536
        )
    
    def set_llm_config(self, provider: str, model_name: str, api_key: str) -> bool:
        """设置LLM配置"""
        try:
            # 查找匹配的提供商
            provider_key = None
            for llm_provider in LLM_MODELS:
                if llm_provider.value == provider:
                    provider_key = llm_provider
                    break

            if provider_key is None:
                return False

            if model_name not in LLM_MODELS[provider_key]:
                return False

            model_info = LLM_MODELS[provider_key][model_name].copy()
            # 移除重复的字段
            model_info.pop('model_name', None)

            self.current_llm_config = LLMConfig(
                provider=provider,
                model_name=model_name,
                api_key=api_key,
                **model_info
            )
            return True
        except Exception as e:
            print(f"LLM配置错误: {e}")
            return False
    
    def set_embedding_config(self, provider: str, model_name: str, api_key: str) -> bool:
        """设置Embedding配置"""
        try:
            # 查找匹配的提供商
            provider_key = None
            for emb_provider in EMBEDDING_MODELS:
                if emb_provider.value == provider:
                    provider_key = emb_provider
                    break

            if provider_key is None:
                return False

            if model_name not in EMBEDDING_MODELS[provider_key]:
                return False

            model_info = EMBEDDING_MODELS[provider_key][model_name].copy()
            # 移除重复的字段
            model_info.pop('model_name', None)

            self.current_embedding_config = EmbeddingConfig(
                provider=provider,
                model_name=model_name,
                api_key=api_key,
                **model_info
            )
            return True
        except Exception as e:
            print(f"Embedding配置错误: {e}")
            return False
    
    def get_available_llm_models(self) -> Dict[str, Any]:
        """获取可用的LLM模型列表"""
        return {
            provider.value: list(models.keys())
            for provider, models in LLM_MODELS.items()
        }
    
    def get_available_embedding_models(self) -> Dict[str, Any]:
        """获取可用的Embedding模型列表"""
        return {
            provider.value: list(models.keys())
            for provider, models in EMBEDDING_MODELS.items()
        }
    
    def get_current_configs(self) -> Dict[str, Any]:
        """获取当前配置"""
        return {
            "llm": self.current_llm_config.model_dump() if self.current_llm_config else None,
            "embedding": self.current_embedding_config.model_dump() if self.current_embedding_config else None
        }

# 全局模型管理器实例
model_manager = ModelManager()
