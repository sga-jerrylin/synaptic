"""
问答API - 混合上下文查询
"""

import logging
import time
from typing import Optional, Dict, Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from core.hybrid_engine import CIPHybridEngine

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/qa", tags=["Question Answering"])

class QARequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000, description="查询问题")
    session_id: Optional[str] = Field(None, description="临时会话ID")
    search_limit: Optional[int] = Field(10, ge=1, le=50, description="搜索结果限制")
    include_metadata: Optional[bool] = Field(True, description="是否包含元数据")

class QAResponse(BaseModel):
    status: str
    query: str
    answer: str
    sources: Dict[str, Any]
    processing_time: float
    metadata: Optional[Dict[str, Any]] = None

def get_engine() -> CIPHybridEngine:
    """获取引擎实例"""
    from main import get_engine as main_get_engine
    return main_get_engine()

@router.post("/", response_model=QAResponse)
async def question_answering(
    request: QARequest,
    engine: CIPHybridEngine = Depends(get_engine)
):
    """混合上下文问答"""
    start_time = time.time()
    
    try:
        logger.info(f"收到问答请求: {request.query[:50]}...")
        
        # 验证会话ID（如果提供）
        if request.session_id and request.session_id not in engine.session_contexts:
            raise HTTPException(
                status_code=404, 
                detail=f"会话 {request.session_id} 不存在或已过期"
            )
        
        # 执行混合搜索和问答
        result = await engine.hybrid_search_and_qa(
            query=request.query,
            session_id=request.session_id,
            limit=request.search_limit
        )
        
        if not result.success:
            raise HTTPException(status_code=500, detail=result.error)
        
        processing_time = time.time() - start_time
        
        # 构建响应
        response_data = result.data
        metadata = None
        
        if request.include_metadata:
            metadata = {
                "search_metadata": response_data.get("search_metadata", {}),
                "session_info": None,
                "processing_details": {
                    "query_length": len(request.query),
                    "search_limit": request.search_limit,
                    "has_temporary_context": request.session_id is not None
                }
            }
            
            # 添加会话信息
            if request.session_id and request.session_id in engine.session_contexts:
                session_context = engine.session_contexts[request.session_id]
                metadata["session_info"] = {
                    "session_id": session_context.session_id,
                    "created_at": session_context.created_at.isoformat(),
                    "expires_at": session_context.expires_at.isoformat(),
                    "documents": session_context.documents
                }
        
        logger.info(f"问答完成，耗时: {processing_time:.2f}秒")
        
        return QAResponse(
            status="success",
            query=request.query,
            answer=response_data["combined_answer"],
            sources={
                "permanent": response_data["permanent_results"],
                "temporary": response_data["temporary_results"]
            },
            processing_time=processing_time,
            metadata=metadata
        )
        
    except HTTPException:
        raise
    except Exception as e:
        processing_time = time.time() - start_time
        logger.error(f"问答处理失败: {e}, 耗时: {processing_time:.2f}秒")
        raise HTTPException(status_code=500, detail=f"问答处理失败: {str(e)}")

@router.post("/batch")
async def batch_question_answering(
    queries: list[str],
    session_id: Optional[str] = None,
    engine: CIPHybridEngine = Depends(get_engine)
):
    """批量问答"""
    try:
        if len(queries) > 10:
            raise HTTPException(status_code=400, detail="批量查询最多支持10个问题")
        
        if not queries:
            raise HTTPException(status_code=400, detail="查询列表不能为空")
        
        # 验证会话ID
        if session_id and session_id not in engine.session_contexts:
            raise HTTPException(status_code=404, detail="会话不存在或已过期")
        
        results = []
        total_start_time = time.time()
        
        for i, query in enumerate(queries):
            if not query.strip():
                results.append({
                    "query": query,
                    "status": "error",
                    "error": "查询内容不能为空"
                })
                continue
            
            try:
                start_time = time.time()
                result = await engine.hybrid_search_and_qa(
                    query=query,
                    session_id=session_id,
                    limit=5  # 批量查询使用较小的限制
                )
                processing_time = time.time() - start_time
                
                if result.success:
                    results.append({
                        "query": query,
                        "status": "success",
                        "answer": result.data["combined_answer"],
                        "processing_time": processing_time
                    })
                else:
                    results.append({
                        "query": query,
                        "status": "error",
                        "error": result.error,
                        "processing_time": processing_time
                    })
                    
            except Exception as e:
                processing_time = time.time() - start_time
                results.append({
                    "query": query,
                    "status": "error",
                    "error": str(e),
                    "processing_time": processing_time
                })
        
        total_processing_time = time.time() - total_start_time
        
        return {
            "status": "success",
            "total_queries": len(queries),
            "results": results,
            "total_processing_time": total_processing_time
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"批量问答失败: {e}")
        raise HTTPException(status_code=500, detail=f"批量问答失败: {str(e)}")

@router.get("/suggestions")
async def get_query_suggestions(
    partial_query: str,
    session_id: Optional[str] = None,
    limit: int = 5,
    engine: CIPHybridEngine = Depends(get_engine)
):
    """获取查询建议"""
    try:
        if len(partial_query.strip()) < 2:
            return {
                "status": "success",
                "suggestions": [],
                "message": "请输入至少2个字符"
            }
        
        # 简单的查询建议逻辑
        # 实际实现中可以基于历史查询、知识图谱内容等生成更智能的建议
        suggestions = []
        
        # 基于部分查询生成建议
        if "什么" in partial_query or "what" in partial_query.lower():
            suggestions.extend([
                f"{partial_query}是什么？",
                f"{partial_query}有什么特点？",
                f"{partial_query}的定义是什么？"
            ])
        elif "如何" in partial_query or "how" in partial_query.lower():
            suggestions.extend([
                f"如何{partial_query}？",
                f"{partial_query}的方法是什么？",
                f"{partial_query}的步骤有哪些？"
            ])
        elif "为什么" in partial_query or "why" in partial_query.lower():
            suggestions.extend([
                f"为什么{partial_query}？",
                f"{partial_query}的原因是什么？",
                f"{partial_query}的背景是什么？"
            ])
        else:
            suggestions.extend([
                f"关于{partial_query}的详细信息",
                f"{partial_query}是什么？",
                f"如何理解{partial_query}？"
            ])
        
        # 限制建议数量
        suggestions = suggestions[:limit]
        
        return {
            "status": "success",
            "partial_query": partial_query,
            "suggestions": suggestions,
            "count": len(suggestions)
        }
        
    except Exception as e:
        logger.error(f"获取查询建议失败: {e}")
        raise HTTPException(status_code=500, detail=f"获取查询建议失败: {str(e)}")

@router.get("/history")
async def get_query_history(
    session_id: Optional[str] = None,
    limit: int = 20,
    engine: CIPHybridEngine = Depends(get_engine)
):
    """获取查询历史"""
    try:
        # 简化版本 - 实际实现中应该从数据库获取历史记录
        return {
            "status": "success",
            "message": "查询历史功能待实现",
            "session_id": session_id,
            "history": []
        }
        
    except Exception as e:
        logger.error(f"获取查询历史失败: {e}")
        raise HTTPException(status_code=500, detail=f"获取查询历史失败: {str(e)}")

@router.get("/health")
async def qa_health():
    """问答服务健康检查"""
    return {
        "status": "healthy",
        "service": "qa",
        "endpoints": [
            "POST /api/v1/qa/",
            "POST /api/v1/qa/batch",
            "GET /api/v1/qa/suggestions",
            "GET /api/v1/qa/history"
        ]
    }
