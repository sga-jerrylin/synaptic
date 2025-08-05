"""
文档处理器
负责文档解析、分段、embedding生成等
"""

import re
import logging
from typing import List, Dict, Any, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import hashlib

from .embedding_client import get_embedding_client

logger = logging.getLogger(__name__)

@dataclass
class DocumentChunk:
    """文档片段"""
    id: str
    content: str
    embedding: Optional[List[float]] = None
    metadata: Optional[Dict[str, Any]] = None
    start_pos: int = 0
    end_pos: int = 0

@dataclass
class ProcessedDocument:
    """处理后的文档"""
    id: str
    filename: str
    content: str
    chunks: List[DocumentChunk]
    metadata: Dict[str, Any]
    created_at: datetime
    file_size: int = 0

class DocumentProcessor:
    def __init__(self, chunk_size: int = 500, chunk_overlap: int = 50):
        """
        初始化文档处理器
        
        Args:
            chunk_size: 分段大小（字符数）
            chunk_overlap: 分段重叠大小
        """
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.embedding_client = get_embedding_client()
    
    def clean_text(self, text: str) -> str:
        """
        清理文本内容
        
        Args:
            text: 原始文本
        
        Returns:
            清理后的文本
        """
        # 移除多余的空白字符
        text = re.sub(r'\s+', ' ', text)
        
        # 移除特殊字符（保留中文、英文、数字、基本标点）
        text = re.sub(r'[^\u4e00-\u9fff\w\s.,!?;:()[\]{}"\'-]', '', text)
        
        # 去除首尾空白
        text = text.strip()
        
        return text
    
    def split_text_by_sentences(self, text: str) -> List[str]:
        """
        按句子分割文本
        
        Args:
            text: 输入文本
        
        Returns:
            句子列表
        """
        # 中英文句子分割正则
        sentence_pattern = r'[.!?。！？]+\s*'
        sentences = re.split(sentence_pattern, text)
        
        # 过滤空句子
        sentences = [s.strip() for s in sentences if s.strip()]
        
        return sentences
    
    def create_chunks(self, text: str) -> List[DocumentChunk]:
        """
        将文本分割成块
        
        Args:
            text: 输入文本
        
        Returns:
            文档块列表
        """
        chunks = []
        
        # 清理文本
        clean_text = self.clean_text(text)
        
        # 如果文本很短，直接作为一个块
        if len(clean_text) <= self.chunk_size:
            chunk_id = hashlib.md5(clean_text.encode()).hexdigest()[:8]
            chunk = DocumentChunk(
                id=chunk_id,
                content=clean_text,
                start_pos=0,
                end_pos=len(clean_text),
                metadata={"chunk_index": 0, "total_chunks": 1}
            )
            chunks.append(chunk)
            return chunks
        
        # 按句子分割
        sentences = self.split_text_by_sentences(clean_text)
        
        current_chunk = ""
        current_start = 0
        chunk_index = 0
        
        for sentence in sentences:
            # 如果添加这个句子会超过块大小
            if len(current_chunk) + len(sentence) > self.chunk_size and current_chunk:
                # 保存当前块
                chunk_id = f"{hashlib.md5(current_chunk.encode()).hexdigest()[:8]}_{chunk_index}"
                chunk = DocumentChunk(
                    id=chunk_id,
                    content=current_chunk.strip(),
                    start_pos=current_start,
                    end_pos=current_start + len(current_chunk),
                    metadata={"chunk_index": chunk_index}
                )
                chunks.append(chunk)
                
                # 开始新块（保留重叠）
                overlap_text = current_chunk[-self.chunk_overlap:] if len(current_chunk) > self.chunk_overlap else current_chunk
                current_chunk = overlap_text + " " + sentence
                current_start = current_start + len(current_chunk) - len(overlap_text) - len(sentence) - 1
                chunk_index += 1
            else:
                # 添加句子到当前块
                if current_chunk:
                    current_chunk += " " + sentence
                else:
                    current_chunk = sentence
        
        # 保存最后一个块
        if current_chunk.strip():
            chunk_id = f"{hashlib.md5(current_chunk.encode()).hexdigest()[:8]}_{chunk_index}"
            chunk = DocumentChunk(
                id=chunk_id,
                content=current_chunk.strip(),
                start_pos=current_start,
                end_pos=current_start + len(current_chunk),
                metadata={"chunk_index": chunk_index}
            )
            chunks.append(chunk)
        
        # 更新总块数信息
        total_chunks = len(chunks)
        for chunk in chunks:
            chunk.metadata["total_chunks"] = total_chunks
        
        logger.info(f"文本分割完成: {len(clean_text)} 字符 -> {total_chunks} 个块")
        return chunks
    
    async def generate_embeddings(self, chunks: List[DocumentChunk]) -> List[DocumentChunk]:
        """
        为文档块生成embeddings
        
        Args:
            chunks: 文档块列表
        
        Returns:
            包含embeddings的文档块列表
        """
        try:
            # 提取文本内容
            texts = [chunk.content for chunk in chunks]
            
            # 批量生成embeddings
            embeddings = await self.embedding_client.create_embeddings(
                texts, 
                task="retrieval.passage"  # 用于检索的文档片段
            )
            
            # 将embeddings分配给对应的块
            for i, chunk in enumerate(chunks):
                if i < len(embeddings):
                    chunk.embedding = embeddings[i]
            
            logger.info(f"成功为 {len(chunks)} 个文档块生成embeddings")
            return chunks
            
        except Exception as e:
            logger.error(f"生成embeddings失败: {e}")
            # 即使embedding失败，也返回文档块（只是没有embedding）
            return chunks
    
    async def process_document(
        self,
        content: str,
        filename: str,
        content_type: str = "text/plain",
        file_size: int = 0
    ) -> ProcessedDocument:
        """
        处理文档
        
        Args:
            content: 文档内容
            filename: 文件名
            content_type: 内容类型
        
        Returns:
            处理后的文档
        """
        try:
            # 生成文档ID
            doc_id = hashlib.md5(f"{filename}_{content}".encode()).hexdigest()[:16]
            
            # 创建文档块
            chunks = self.create_chunks(content)
            
            # 生成embeddings
            chunks = await self.generate_embeddings(chunks)
            
            # 创建处理后的文档
            processed_doc = ProcessedDocument(
                id=doc_id,
                filename=filename,
                content=content,
                chunks=chunks,
                metadata={
                    "content_type": content_type,
                    "original_length": len(content),
                    "chunk_count": len(chunks),
                    "has_embeddings": all(chunk.embedding is not None for chunk in chunks),
                    "file_size": file_size
                },
                created_at=datetime.now(),
                file_size=file_size
            )
            
            logger.info(f"文档处理完成: {filename} -> {len(chunks)} 个块")
            return processed_doc
            
        except Exception as e:
            logger.error(f"文档处理失败: {e}")
            raise
    
    async def search_similar_chunks(
        self, 
        query: str, 
        document_chunks: List[DocumentChunk], 
        top_k: int = 5,
        min_similarity: float = 0.1
    ) -> List[Tuple[DocumentChunk, float]]:
        """
        搜索相似的文档块
        
        Args:
            query: 查询文本
            document_chunks: 文档块列表
            top_k: 返回前k个最相似的
            min_similarity: 最小相似度阈值
        
        Returns:
            [(chunk, similarity_score), ...] 按相似度降序排列
        """
        try:
            # 为查询生成embedding
            query_embedding = await self.embedding_client.create_single_embedding(
                query, 
                task="retrieval.query"  # 用于检索的查询
            )
            
            # 过滤有embedding的块
            valid_chunks = [chunk for chunk in document_chunks if chunk.embedding is not None]
            
            if not valid_chunks:
                logger.warning("没有找到有效的embedding块")
                return []
            
            # 计算相似度
            similarities = []
            for chunk in valid_chunks:
                similarity = self.embedding_client.cosine_similarity(query_embedding, chunk.embedding)
                if similarity >= min_similarity:
                    similarities.append((chunk, similarity))
            
            # 按相似度降序排序
            similarities.sort(key=lambda x: x[1], reverse=True)
            
            result = similarities[:top_k]
            logger.info(f"找到 {len(result)} 个相似文档块，最高相似度: {result[0][1]:.4f}" if result else "未找到相似文档块")
            
            return result
            
        except Exception as e:
            logger.error(f"搜索相似块失败: {e}")
            return []

# 全局文档处理器实例
_document_processor: Optional[DocumentProcessor] = None

def get_document_processor() -> DocumentProcessor:
    """获取文档处理器实例"""
    global _document_processor
    if _document_processor is None:
        _document_processor = DocumentProcessor()
    return _document_processor
