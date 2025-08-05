"""
向量存储
简单的内存向量数据库实现，用于MVP演示
"""

import json
import logging
from typing import List, Dict, Any, Optional, Tuple
from dataclasses import dataclass, asdict
from pathlib import Path
import pickle
from datetime import datetime

from .document_processor import DocumentChunk, ProcessedDocument
from .embedding_client import get_embedding_client

logger = logging.getLogger(__name__)

@dataclass
class VectorRecord:
    """向量记录"""
    id: str
    content: str
    embedding: List[float]
    metadata: Dict[str, Any]
    document_id: str
    created_at: datetime

class VectorStore:
    """简单的向量存储实现"""
    
    def __init__(self, storage_path: str = "data/vector_store.pkl"):
        self.storage_path = Path(storage_path)
        self.records: Dict[str, VectorRecord] = {}
        self.document_chunks: Dict[str, List[str]] = {}  # document_id -> chunk_ids
        self.embedding_client = get_embedding_client()
        
        # 确保存储目录存在
        self.storage_path.parent.mkdir(parents=True, exist_ok=True)
        
        # 加载现有数据
        self.load()
    
    def save(self):
        """保存向量存储到文件"""
        try:
            with open(self.storage_path, 'wb') as f:
                data = {
                    'records': self.records,
                    'document_chunks': self.document_chunks
                }
                pickle.dump(data, f)
            logger.info(f"向量存储已保存到 {self.storage_path}")
        except Exception as e:
            logger.error(f"保存向量存储失败: {e}")
    
    def load(self):
        """从文件加载向量存储"""
        try:
            if self.storage_path.exists():
                with open(self.storage_path, 'rb') as f:
                    data = pickle.load(f)
                    self.records = data.get('records', {})
                    self.document_chunks = data.get('document_chunks', {})
                logger.info(f"从 {self.storage_path} 加载了 {len(self.records)} 条向量记录")
            else:
                logger.info("向量存储文件不存在，创建新的存储")
        except Exception as e:
            logger.error(f"加载向量存储失败: {e}")
            self.records = {}
            self.document_chunks = {}
    
    def add_document(self, document: ProcessedDocument):
        """
        添加文档到向量存储
        
        Args:
            document: 处理后的文档
        """
        try:
            chunk_ids = []
            
            for chunk in document.chunks:
                if chunk.embedding is None:
                    logger.warning(f"跳过没有embedding的块: {chunk.id}")
                    continue
                
                # 创建向量记录
                record = VectorRecord(
                    id=chunk.id,
                    content=chunk.content,
                    embedding=chunk.embedding,
                    metadata={
                        **chunk.metadata,
                        "filename": document.filename,
                        "content_type": document.metadata.get("content_type", "text/plain"),
                        "start_pos": chunk.start_pos,
                        "end_pos": chunk.end_pos
                    },
                    document_id=document.id,
                    created_at=document.created_at
                )
                
                # 添加到存储
                self.records[chunk.id] = record
                chunk_ids.append(chunk.id)
            
            # 记录文档的块ID列表
            self.document_chunks[document.id] = chunk_ids
            
            # 保存到文件
            self.save()
            
            logger.info(f"文档 {document.filename} 的 {len(chunk_ids)} 个块已添加到向量存储")
            
        except Exception as e:
            logger.error(f"添加文档到向量存储失败: {e}")
            raise
    
    def remove_document(self, document_id: str):
        """
        从向量存储中移除文档
        
        Args:
            document_id: 文档ID
        """
        try:
            if document_id in self.document_chunks:
                chunk_ids = self.document_chunks[document_id]
                
                # 移除所有相关的块
                for chunk_id in chunk_ids:
                    if chunk_id in self.records:
                        del self.records[chunk_id]
                
                # 移除文档记录
                del self.document_chunks[document_id]
                
                # 保存到文件
                self.save()
                
                logger.info(f"文档 {document_id} 及其 {len(chunk_ids)} 个块已从向量存储中移除")
            else:
                logger.warning(f"文档 {document_id} 不存在于向量存储中")
                
        except Exception as e:
            logger.error(f"移除文档失败: {e}")
            raise
    
    async def search(
        self, 
        query: str, 
        top_k: int = 5, 
        min_similarity: float = 0.1,
        document_ids: Optional[List[str]] = None
    ) -> List[Tuple[VectorRecord, float]]:
        """
        搜索相似的向量记录
        
        Args:
            query: 查询文本
            top_k: 返回前k个最相似的
            min_similarity: 最小相似度阈值
            document_ids: 限制搜索的文档ID列表
        
        Returns:
            [(record, similarity_score), ...] 按相似度降序排列
        """
        try:
            if not self.records:
                logger.info("向量存储为空")
                return []
            
            # 为查询生成embedding
            query_embedding = await self.embedding_client.create_single_embedding(
                query, 
                task="retrieval.query"
            )
            
            # 过滤记录
            candidate_records = []
            for record in self.records.values():
                # 如果指定了文档ID，只搜索这些文档
                if document_ids and record.document_id not in document_ids:
                    continue
                candidate_records.append(record)
            
            if not candidate_records:
                logger.info("没有找到候选记录")
                return []
            
            # 计算相似度
            similarities = []
            for record in candidate_records:
                similarity = self.embedding_client.cosine_similarity(
                    query_embedding, 
                    record.embedding
                )
                if similarity >= min_similarity:
                    similarities.append((record, similarity))
            
            # 按相似度降序排序
            similarities.sort(key=lambda x: x[1], reverse=True)
            
            result = similarities[:top_k]
            logger.info(f"搜索完成: 查询='{query}', 找到 {len(result)} 个相似记录")
            
            return result
            
        except Exception as e:
            logger.error(f"向量搜索失败: {e}")
            return []
    
    def get_document_chunks(self, document_id: str) -> List[VectorRecord]:
        """
        获取文档的所有块
        
        Args:
            document_id: 文档ID
        
        Returns:
            文档块记录列表
        """
        if document_id not in self.document_chunks:
            return []
        
        chunk_ids = self.document_chunks[document_id]
        chunks = []
        
        for chunk_id in chunk_ids:
            if chunk_id in self.records:
                chunks.append(self.records[chunk_id])
        
        return chunks
    
    def get_stats(self) -> Dict[str, Any]:
        """
        获取向量存储统计信息
        
        Returns:
            统计信息字典
        """
        return {
            "total_records": len(self.records),
            "total_documents": len(self.document_chunks),
            "storage_path": str(self.storage_path),
            "storage_size_mb": self.storage_path.stat().st_size / 1024 / 1024 if self.storage_path.exists() else 0
        }
    
    def list_documents(self) -> List[Dict[str, Any]]:
        """
        列出所有文档
        
        Returns:
            文档信息列表
        """
        documents = []
        
        for doc_id, chunk_ids in self.document_chunks.items():
            if chunk_ids and chunk_ids[0] in self.records:
                first_chunk = self.records[chunk_ids[0]]
                documents.append({
                    "document_id": doc_id,
                    "filename": first_chunk.metadata.get("filename", "unknown"),
                    "chunk_count": len(chunk_ids),
                    "created_at": first_chunk.created_at.isoformat(),
                    "content_type": first_chunk.metadata.get("content_type", "text/plain"),
                    "file_size": first_chunk.metadata.get("file_size", 0)
                })
        
        return documents

# 全局向量存储实例
_vector_store: Optional[VectorStore] = None

def get_vector_store() -> VectorStore:
    """获取向量存储实例"""
    global _vector_store
    if _vector_store is None:
        _vector_store = VectorStore()
    return _vector_store
