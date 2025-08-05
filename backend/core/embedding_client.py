"""
Embedding客户端
支持Jina AI和其他embedding模型
"""

import asyncio
import aiohttp
import json
import logging
import numpy as np
from typing import List, Dict, Any, Optional, Union
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class EmbeddingConfig:
    provider: str = "jina"
    api_key: str = "jina_32f6df967e964dd3826107bcdd4e7b3530CRKx6fuRHtqPkgTHn7EtYJQQ_X"
    base_url: str = "https://api.jina.ai/v1/embeddings"
    model: str = "jina-embeddings-v4"
    task: str = "text-matching"
    dimensions: int = 1024

class EmbeddingClient:
    def __init__(self, config: EmbeddingConfig):
        self.config = config
        self.session = None
    
    async def _get_session(self):
        """获取或创建HTTP会话"""
        if self.session is None or self.session.closed:
            self.session = aiohttp.ClientSession()
        return self.session
    
    async def close(self):
        """关闭HTTP会话"""
        if self.session and not self.session.closed:
            await self.session.close()
    
    async def create_embeddings(
        self, 
        texts: Union[str, List[str]], 
        task: Optional[str] = None
    ) -> List[List[float]]:
        """
        创建文本embeddings
        
        Args:
            texts: 单个文本或文本列表
            task: 任务类型，如 text-matching, retrieval.query, retrieval.passage
        
        Returns:
            embedding向量列表
        """
        try:
            session = await self._get_session()
            
            # 确保texts是列表
            if isinstance(texts, str):
                texts = [texts]
            
            # 构建请求数据
            input_data = [{"text": text} for text in texts]
            
            request_data = {
                "model": self.config.model,
                "task": task or self.config.task,
                "input": input_data
            }
            
            # 构建请求头
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.config.api_key}"
            }
            
            logger.info(f"调用Embedding API: {self.config.base_url}")
            logger.debug(f"请求数据: {len(texts)} 个文本")
            
            async with session.post(
                self.config.base_url, 
                json=request_data, 
                headers=headers
            ) as response:
                if response.status != 200:
                    error_text = await response.text()
                    logger.error(f"Embedding API调用失败: {response.status} - {error_text}")
                    raise Exception(f"Embedding API调用失败: {response.status} - {error_text}")
                
                result = await response.json()
                
                # 提取embedding向量
                embeddings = []
                if "data" in result:
                    for item in result["data"]:
                        if "embedding" in item:
                            embeddings.append(item["embedding"])
                
                logger.info(f"成功生成 {len(embeddings)} 个embedding向量")
                return embeddings
                
        except Exception as e:
            logger.error(f"Embedding API调用异常: {e}")
            raise
    
    async def create_single_embedding(self, text: str, task: Optional[str] = None) -> List[float]:
        """
        为单个文本创建embedding
        
        Args:
            text: 文本内容
            task: 任务类型
        
        Returns:
            embedding向量
        """
        embeddings = await self.create_embeddings([text], task)
        return embeddings[0] if embeddings else []
    
    def cosine_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        """
        计算两个向量的余弦相似度
        
        Args:
            vec1: 向量1
            vec2: 向量2
        
        Returns:
            相似度分数 (0-1)
        """
        try:
            # 转换为numpy数组
            a = np.array(vec1)
            b = np.array(vec2)
            
            # 计算余弦相似度
            dot_product = np.dot(a, b)
            norm_a = np.linalg.norm(a)
            norm_b = np.linalg.norm(b)
            
            if norm_a == 0 or norm_b == 0:
                return 0.0
            
            similarity = dot_product / (norm_a * norm_b)
            return float(similarity)
            
        except Exception as e:
            logger.error(f"计算相似度失败: {e}")
            return 0.0
    
    def find_most_similar(
        self, 
        query_embedding: List[float], 
        candidate_embeddings: List[List[float]], 
        top_k: int = 5
    ) -> List[tuple]:
        """
        找到最相似的embedding
        
        Args:
            query_embedding: 查询向量
            candidate_embeddings: 候选向量列表
            top_k: 返回前k个最相似的
        
        Returns:
            [(index, similarity_score), ...] 按相似度降序排列
        """
        similarities = []
        
        for i, candidate in enumerate(candidate_embeddings):
            similarity = self.cosine_similarity(query_embedding, candidate)
            similarities.append((i, similarity))
        
        # 按相似度降序排序
        similarities.sort(key=lambda x: x[1], reverse=True)
        
        return similarities[:top_k]

# 全局embedding客户端实例
_embedding_client: Optional[EmbeddingClient] = None

def get_embedding_client() -> EmbeddingClient:
    """获取Embedding客户端实例"""
    global _embedding_client
    if _embedding_client is None:
        config = EmbeddingConfig()
        _embedding_client = EmbeddingClient(config)
    return _embedding_client

async def update_embedding_config(config: EmbeddingConfig):
    """更新Embedding配置"""
    global _embedding_client
    if _embedding_client:
        await _embedding_client.close()
    _embedding_client = EmbeddingClient(config)

# 测试函数
async def test_embedding_client():
    """测试Embedding客户端"""
    client = get_embedding_client()
    
    try:
        # 测试文本
        texts = [
            "人工智能是计算机科学的一个分支",
            "机器学习是人工智能的重要组成部分",
            "今天天气很好，适合出去散步"
        ]
        
        # 生成embeddings
        embeddings = await client.create_embeddings(texts)
        print(f"生成了 {len(embeddings)} 个embedding向量")
        print(f"向量维度: {len(embeddings[0]) if embeddings else 0}")
        
        # 测试相似度计算
        if len(embeddings) >= 2:
            similarity = client.cosine_similarity(embeddings[0], embeddings[1])
            print(f"前两个文本的相似度: {similarity:.4f}")
        
        return True
        
    except Exception as e:
        print(f"Embedding测试失败: {e}")
        return False
    finally:
        await client.close()

if __name__ == "__main__":
    # 运行测试
    asyncio.run(test_embedding_client())
