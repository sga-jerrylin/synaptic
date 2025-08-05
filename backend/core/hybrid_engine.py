"""
SGA-CIP 混合图谱引擎
整合 Graphiti 和 Knowledge Graph Studio 的核心功能
"""

import asyncio
import uuid
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
import sys
import os

# 添加路径以导入 Graphiti
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'graphiti_core'))

from graphiti_core import Graphiti
from graphiti_core.nodes import EpisodeType
from core.model_config import model_manager

logger = logging.getLogger(__name__)

@dataclass
class SessionContext:
    """会话上下文管理"""
    session_id: str
    created_at: datetime
    expires_at: datetime
    temp_graph_database: str
    documents: List[str]
    metadata: Dict[str, Any]

@dataclass
class ProcessingResult:
    """处理结果"""
    success: bool
    message: str
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None

class DocumentProcessor:
    """文档处理器"""
    
    @staticmethod
    def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
        """智能文本分块"""
        paragraphs = text.split('\n\n')
        chunks = []
        current_chunk = ""
        
        for paragraph in paragraphs:
            if len(current_chunk) + len(paragraph) <= chunk_size:
                current_chunk += paragraph + "\n\n"
            else:
                if current_chunk:
                    chunks.append(current_chunk.strip())
                current_chunk = paragraph + "\n\n"
        
        if current_chunk:
            chunks.append(current_chunk.strip())
        
        return chunks if chunks else [text]
    
    @staticmethod
    def extract_metadata(text: str) -> Dict[str, Any]:
        """提取文档元数据"""
        import re
        metadata = {
            "word_count": len(text.split()),
            "char_count": len(text),
            "paragraph_count": len(text.split('\n\n')),
            "has_urls": bool(re.search(r'https?://', text)),
            "has_emails": bool(re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text)),
            "language": "zh" if re.search(r'[\u4e00-\u9fff]', text) else "en"
        }
        return metadata

class CIPHybridEngine:
    """SGA-CIP 混合图谱引擎"""
    
    def __init__(self, 
                 neo4j_uri: str = "bolt://localhost:7687", 
                 neo4j_user: str = "neo4j", 
                 neo4j_password: str = "password",
                 mongodb_uri: Optional[str] = None):
        
        self.neo4j_uri = neo4j_uri
        self.neo4j_user = neo4j_user
        self.neo4j_password = neo4j_password
        self.mongodb_uri = mongodb_uri
        
        # 初始化 Graphiti 永久图谱
        self.permanent_graphiti = None
        
        # 临时图谱实例管理
        self.temporary_graphitis: Dict[str, Graphiti] = {}
        self.session_contexts: Dict[str, SessionContext] = {}
        
        # 文档处理器
        self.doc_processor = DocumentProcessor()

        # 模型管理器
        self.model_manager = model_manager

        logger.info("CIP混合引擎初始化完成")

    def get_current_model_configs(self) -> Dict[str, Any]:
        """获取当前模型配置"""
        return self.model_manager.get_current_configs()

    def update_llm_config(self, provider: str, model_name: str, api_key: str) -> bool:
        """更新LLM配置"""
        return self.model_manager.set_llm_config(provider, model_name, api_key)

    def update_embedding_config(self, provider: str, model_name: str, api_key: str) -> bool:
        """更新Embedding配置"""
        return self.model_manager.set_embedding_config(provider, model_name, api_key)

    async def initialize(self) -> ProcessingResult:
        """初始化图谱数据库"""
        try:
            # 导入必要的类
            from graphiti_core.llm_client.config import LLMConfig
            from graphiti_core.llm_client.openai_client import OpenAIClient
            from graphiti_core.embedder.jina import JinaEmbedder, JinaEmbedderConfig
            import os

            # 从环境变量获取配置
            # LLM使用DeepSeek
            llm_api_key = os.getenv("OPENAI_API_KEY", "sk-ea98b5da86954ddcaa2ff10e5bbba2b4")
            llm_base_url = os.getenv("OPENAI_BASE_URL", "https://api.deepseek.com")
            model_name = os.getenv("MODEL_NAME", "deepseek-chat")

            # Embedding使用Jina AI
            jina_api_key = os.getenv("JINA_API_KEY", "jina_32f6df967e964dd3826107bcdd4e7b3530CRKx6fuRHtqPkgTHn7EtYJQQ_X")
            jina_base_url = "https://api.jina.ai/v1"
            embedding_model = "jina-embeddings-v4"

            logger.info(f"使用混合配置初始化Graphiti:")
            logger.info(f"  LLM: DeepSeek ({llm_base_url}, 模型: {model_name})")
            logger.info(f"  Embedding: Jina AI ({jina_base_url}, 模型: {embedding_model})")

            # 创建LLM配置 (DeepSeek)
            llm_config = LLMConfig(
                api_key=llm_api_key,
                base_url=llm_base_url,
                model=model_name
            )

            # 创建Embedding配置 (Jina AI)
            # 根据官方文档，jina-embeddings-v4输出2048维向量
            embedding_config = JinaEmbedderConfig(
                api_key=jina_api_key,
                base_url=jina_base_url,
                embedding_model=embedding_model,
                task="text-matching",
                embedding_dim=2048  # Jina Embeddings V4的官方输出维度
            )

            logger.info(f"Jina AI配置: 模型={embedding_model}, 维度={embedding_config.embedding_dim} (官方规格)")

            # 创建配置好的客户端
            llm_client = OpenAIClient(config=llm_config)
            embedder = JinaEmbedder(config=embedding_config)

            # 使用配置好的客户端初始化Graphiti
            self.permanent_graphiti = Graphiti(
                uri=self.neo4j_uri,
                user=self.neo4j_user,
                password=self.neo4j_password,
                llm_client=llm_client,
                embedder=embedder
            )

            await self.permanent_graphiti.build_indices_and_constraints()
            logger.info("永久图谱数据库初始化完成")
            return ProcessingResult(
                success=True,
                message="图谱数据库初始化成功"
            )
        except Exception as e:
            logger.error(f"图谱数据库初始化失败: {e}")
            return ProcessingResult(
                success=False,
                message="图谱数据库初始化失败",
                error=str(e)
            )
    
    async def process_permanent_document(self, 
                                       file_content: str, 
                                       file_name: str,
                                       file_type: str = "text") -> ProcessingResult:
        """处理永久文档"""
        try:
            if not self.permanent_graphiti:
                await self.initialize()
            
            logger.info(f"开始处理永久文档: {file_name}")
            
            # 1. 提取文档元数据
            metadata = self.doc_processor.extract_metadata(file_content)
            
            # 2. 智能分块
            chunks = self.doc_processor.chunk_text(file_content)
            logger.info(f"文档分块完成，共 {len(chunks)} 个块")
            
            # 3. 批量创建 Episodes
            episodes_results = []
            for i, chunk in enumerate(chunks):
                try:
                    result = await self.permanent_graphiti.add_episode(
                        name=f"{file_name}_chunk_{i+1}",
                        episode_body=chunk,
                        source=EpisodeType.text,
                        source_description=f"{file_type} document: {file_name}",
                        reference_time=datetime.now()
                    )
                    episodes_results.append(result)
                    logger.debug(f"处理块 {i+1}/{len(chunks)} 完成")
                except Exception as e:
                    logger.warning(f"处理块 {i+1} 时出错: {e}")
                    continue
            
            # 4. 统计处理结果
            total_nodes = sum(len(r.nodes) for r in episodes_results)
            total_edges = sum(len(r.edges) for r in episodes_results)
            
            result_data = {
                "file_name": file_name,
                "file_type": file_type,
                "metadata": metadata,
                "chunks_processed": len(chunks),
                "episodes_created": len(episodes_results),
                "nodes_created": total_nodes,
                "edges_created": total_edges,
                "processing_time": datetime.now().isoformat()
            }
            
            logger.info(f"永久文档处理完成: {file_name}, 节点: {total_nodes}, 边: {total_edges}")
            
            return ProcessingResult(
                success=True,
                message=f"永久文档 {file_name} 处理成功",
                data=result_data
            )
            
        except Exception as e:
            logger.error(f"处理永久文档失败: {e}")
            return ProcessingResult(
                success=False,
                message=f"处理永久文档 {file_name} 失败",
                error=str(e)
            )
    
    async def create_temporary_session(self, 
                                     file_content: str, 
                                     file_name: str) -> ProcessingResult:
        """创建临时会话和图谱"""
        try:
            session_id = str(uuid.uuid4())
            temp_db_name = f"temp_{session_id.replace('-', '_')}"
            
            logger.info(f"创建临时会话: {session_id}")
            
            # 创建临时 Graphiti 实例
            temp_graphiti = Graphiti(
                uri=self.neo4j_uri,
                user=self.neo4j_user,
                password=self.neo4j_password
            )
            
            # 初始化临时数据库
            await temp_graphiti.build_indices_and_constraints()
            
            # 处理临时文档
            metadata = self.doc_processor.extract_metadata(file_content)
            
            episode_result = await temp_graphiti.add_episode(
                name=f"temp_{file_name}",
                episode_body=file_content,
                source=EpisodeType.text,
                source_description=f"temporary document: {file_name}",
                reference_time=datetime.now()
            )
            
            # 创建会话上下文
            session_context = SessionContext(
                session_id=session_id,
                created_at=datetime.now(),
                expires_at=datetime.now() + timedelta(hours=24),
                temp_graph_database=temp_db_name,
                documents=[file_name],
                metadata=metadata
            )
            
            # 存储会话信息
            self.temporary_graphitis[session_id] = temp_graphiti
            self.session_contexts[session_id] = session_context
            
            result_data = {
                "session_id": session_id,
                "file_name": file_name,
                "expires_at": session_context.expires_at.isoformat(),
                "nodes_created": len(episode_result.nodes),
                "edges_created": len(episode_result.edges),
                "metadata": metadata
            }
            
            logger.info(f"临时会话创建成功: {session_id}")
            
            return ProcessingResult(
                success=True,
                message=f"临时会话 {session_id} 创建成功",
                data=result_data
            )
            
        except Exception as e:
            logger.error(f"创建临时会话失败: {e}")
            return ProcessingResult(
                success=False,
                message="创建临时会话失败",
                error=str(e)
            )
    
    async def hybrid_search_and_qa(self, 
                                  query: str, 
                                  session_id: Optional[str] = None,
                                  limit: int = 10) -> ProcessingResult:
        """混合上下文搜索和问答"""
        try:
            if not self.permanent_graphiti:
                await self.initialize()
                
            logger.info(f"执行混合搜索: {query[:50]}...")
            
            # 1. 搜索永久图谱
            permanent_results = await self.permanent_graphiti.search(
                query=query,
                num_results=limit
            )
            
            response_data = {
                "query": query,
                "permanent_results": {
                    "nodes": [],
                    "edges": [self._serialize_edge(edge) for edge in permanent_results],
                    "chunks": [self._serialize_edge_as_chunk(edge) for edge in permanent_results]
                },
                "temporary_results": None,
                "combined_answer": None,
                "search_metadata": {
                    "permanent_nodes_found": 0,
                    "permanent_edges_found": len(permanent_results),
                    "permanent_chunks_found": len(permanent_results)
                }
            }
            
            # 2. 如果有临时会话，也搜索临时图谱
            if session_id and session_id in self.temporary_graphitis:
                temp_graphiti = self.temporary_graphitis[session_id]
                temp_results = await temp_graphiti.search(
                    query=query,
                    num_results=max(5, limit // 2)
                )
                
                response_data["temporary_results"] = {
                    "nodes": [],
                    "edges": [self._serialize_edge(edge) for edge in temp_results],
                    "chunks": [self._serialize_edge_as_chunk(edge) for edge in temp_results]
                }

                response_data["search_metadata"].update({
                    "temporary_nodes_found": 0,
                    "temporary_edges_found": len(temp_results),
                    "temporary_chunks_found": len(temp_results)
                })
                
                # 3. 生成综合答案
                response_data["combined_answer"] = await self._generate_combined_answer(
                    query, permanent_results, temp_results
                )
            else:
                # 仅基于永久图谱生成答案
                response_data["combined_answer"] = await self._generate_permanent_answer(
                    query, permanent_results
                )
            
            logger.info(f"混合搜索完成，永久结果: {len(permanent_results)} 条边")
            
            return ProcessingResult(
                success=True,
                message="混合搜索完成",
                data=response_data
            )
            
        except Exception as e:
            logger.error(f"混合搜索失败: {e}")
            return ProcessingResult(
                success=False,
                message="混合搜索失败",
                error=str(e)
            )
    
    # 私有辅助方法
    def _serialize_node(self, node) -> Dict[str, Any]:
        """序列化节点对象"""
        try:
            return {
                "id": str(node.uuid),
                "name": getattr(node, 'name', 'Unknown'),
                "type": node.__class__.__name__,
                "properties": node.model_dump() if hasattr(node, 'model_dump') else {}
            }
        except Exception:
            return {"id": "unknown", "name": "Unknown", "type": "Unknown", "properties": {}}
    
    def _serialize_edge(self, edge) -> Dict[str, Any]:
        """序列化边对象"""
        try:
            return {
                "id": str(edge.uuid),
                "source": str(edge.source_node_uuid),
                "target": str(edge.target_node_uuid),
                "type": edge.__class__.__name__,
                "properties": edge.model_dump() if hasattr(edge, 'model_dump') else {}
            }
        except Exception:
            return {"id": "unknown", "source": "unknown", "target": "unknown", "type": "Unknown", "properties": {}}
    
    def _serialize_chunk(self, chunk) -> Dict[str, Any]:
        """序列化块对象"""
        try:
            return {
                "content": getattr(chunk, 'content', ''),
                "metadata": getattr(chunk, 'metadata', {}),
                "score": getattr(chunk, 'score', 0.0)
            }
        except Exception:
            return {"content": "", "metadata": {}, "score": 0.0}

    def _serialize_edge_as_chunk(self, edge) -> Dict[str, Any]:
        """将边对象序列化为块格式"""
        try:
            # 从边对象提取内容
            content = getattr(edge, 'fact', '') or getattr(edge, 'name', '')
            return {
                "content": content,
                "metadata": {
                    "edge_id": str(getattr(edge, 'uuid', '')),
                    "source_node": str(getattr(edge, 'source_node_uuid', '')),
                    "target_node": str(getattr(edge, 'target_node_uuid', '')),
                    "edge_type": edge.__class__.__name__
                },
                "score": 1.0
            }
        except Exception:
            return {"content": "", "metadata": {}, "score": 0.0}
    
    async def _generate_combined_answer(self, query: str, permanent_results, temp_results) -> str:
        """生成综合答案"""
        # 从边对象提取内容
        permanent_content = " ".join([getattr(edge, 'fact', '') or getattr(edge, 'name', '') for edge in permanent_results[:3]]) if permanent_results else "暂无相关信息"
        temp_content = " ".join([getattr(edge, 'fact', '') or getattr(edge, 'name', '') for edge in temp_results[:2]]) if temp_results else "暂无相关信息"

        return f"""基于核心知识库和临时文档的综合回答：

问题：{query}

核心知识库相关信息：
{permanent_content[:500]}

临时文档相关信息：
{temp_content[:300]}

综合分析：
根据检索到的信息，我为您提供以上相关内容。如需更详细的分析，请提供更具体的问题。

[注：这是基于检索结果的综合答案，未使用LLM生成]"""

    async def _generate_permanent_answer(self, query: str, permanent_results) -> str:
        """基于永久图谱生成答案"""
        content = " ".join([getattr(edge, 'fact', '') or getattr(edge, 'name', '') for edge in permanent_results[:5]]) if permanent_results else "暂无相关信息"

        return f"""基于核心知识库的回答：

问题：{query}

相关信息：
{content[:800]}

根据核心知识库的内容，以上是与您的问题最相关的信息。

[注：这是基于核心知识库的回答，未使用LLM生成]"""
