"""
文档管理API
"""

import logging
import uuid
from typing import Optional

from fastapi import APIRouter, UploadFile, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel

from core.hybrid_engine import CIPHybridEngine

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/documents", tags=["Documents"])

class DocumentResponse(BaseModel):
    status: str
    message: str
    document_id: Optional[str] = None
    session_id: Optional[str] = None
    processing_stats: Optional[dict] = None

def get_engine() -> CIPHybridEngine:
    """获取引擎实例 - 这里需要从main.py导入"""
    from main import get_engine as main_get_engine
    return main_get_engine()

async def process_permanent_document_task(
    engine: CIPHybridEngine, 
    content: str, 
    filename: str, 
    content_type: str
):
    """后台任务：处理永久文档"""
    try:
        result = await engine.process_permanent_document(content, filename, content_type)
        if result.success:
            logger.info(f"后台处理完成: {filename}")
        else:
            logger.error(f"后台处理失败: {filename}, {result.error}")
    except Exception as e:
        logger.error(f"后台处理异常: {filename}, {e}")

@router.post("/permanent", response_model=DocumentResponse)
async def upload_permanent_document(
    file: UploadFile,
    background_tasks: BackgroundTasks,
    engine: CIPHybridEngine = Depends(get_engine)
):
    """上传永久文档到核心知识库"""
    try:
        # 验证文件类型
        if not file.filename:
            raise HTTPException(status_code=400, detail="文件名不能为空")
        
        # 读取文件内容
        content = await file.read()
        
        # 尝试解码文件内容
        try:
            if file.content_type and 'text' in file.content_type:
                file_content = content.decode('utf-8')
            else:
                # 尝试常见编码
                for encoding in ['utf-8', 'gbk', 'gb2312']:
                    try:
                        file_content = content.decode(encoding)
                        break
                    except UnicodeDecodeError:
                        continue
                else:
                    raise HTTPException(status_code=400, detail="无法解码文件内容，请确保文件为文本格式")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"文件解码失败: {str(e)}")
        
        # 验证内容长度
        if len(file_content.strip()) < 10:
            raise HTTPException(status_code=400, detail="文件内容太短，至少需要10个字符")
        
        # 生成文档ID
        document_id = str(uuid.uuid4())
        
        # 后台处理文档
        background_tasks.add_task(
            process_permanent_document_task,
            engine, file_content, file.filename, file.content_type or "text/plain"
        )
        
        logger.info(f"永久文档已提交处理: {file.filename}")
        
        return DocumentResponse(
            status="success",
            message=f"文档 {file.filename} 已提交处理，正在构建知识图谱",
            document_id=document_id,
            processing_stats={
                "file_size": len(content),
                "content_length": len(file_content),
                "estimated_chunks": len(file_content) // 1000 + 1
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"上传永久文档失败: {e}")
        raise HTTPException(status_code=500, detail=f"文档处理失败: {str(e)}")

@router.post("/temporary", response_model=DocumentResponse)
async def upload_temporary_document(
    file: UploadFile,
    engine: CIPHybridEngine = Depends(get_engine)
):
    """上传临时文档"""
    try:
        # 验证文件
        if not file.filename:
            raise HTTPException(status_code=400, detail="文件名不能为空")
        
        # 读取文件内容
        content = await file.read()
        
        # 解码文件内容
        try:
            if file.content_type and 'text' in file.content_type:
                file_content = content.decode('utf-8')
            else:
                # 尝试常见编码
                for encoding in ['utf-8', 'gbk', 'gb2312']:
                    try:
                        file_content = content.decode(encoding)
                        break
                    except UnicodeDecodeError:
                        continue
                else:
                    raise HTTPException(status_code=400, detail="无法解码文件内容")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"文件解码失败: {str(e)}")
        
        # 验证内容长度
        if len(file_content.strip()) < 10:
            raise HTTPException(status_code=400, detail="文件内容太短")
        
        # 创建临时会话
        result = await engine.create_temporary_session(file_content, file.filename)
        
        if not result.success:
            raise HTTPException(status_code=500, detail=result.error)
        
        logger.info(f"临时文档处理成功: {file.filename}")
        
        return DocumentResponse(
            status="success",
            message=f"临时文档 {file.filename} 已处理，会话已创建",
            session_id=result.data["session_id"],
            processing_stats=result.data
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"上传临时文档失败: {e}")
        raise HTTPException(status_code=500, detail=f"临时文档处理失败: {str(e)}")

@router.get("/sessions")
async def list_sessions(engine: CIPHybridEngine = Depends(get_engine)):
    """列出所有活跃会话"""
    try:
        sessions = []
        for session_id, context in engine.session_contexts.items():
            sessions.append({
                "session_id": session_id,
                "created_at": context.created_at.isoformat(),
                "expires_at": context.expires_at.isoformat(),
                "documents": context.documents,
                "metadata": context.metadata
            })
        
        return {
            "status": "success",
            "sessions": sessions,
            "total": len(sessions)
        }
        
    except Exception as e:
        logger.error(f"获取会话列表失败: {e}")
        raise HTTPException(status_code=500, detail=f"获取会话列表失败: {str(e)}")

@router.delete("/sessions/{session_id}")
async def delete_session(
    session_id: str,
    engine: CIPHybridEngine = Depends(get_engine)
):
    """删除指定会话"""
    try:
        if session_id not in engine.session_contexts:
            raise HTTPException(status_code=404, detail="会话不存在")
        
        # 清理会话
        if session_id in engine.temporary_graphitis:
            temp_graphiti = engine.temporary_graphitis[session_id]
            await temp_graphiti.driver.close()
            del engine.temporary_graphitis[session_id]
        
        if session_id in engine.session_contexts:
            del engine.session_contexts[session_id]
        
        logger.info(f"会话已删除: {session_id}")
        
        return {
            "status": "success",
            "message": f"会话 {session_id} 已删除"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"删除会话失败: {e}")
        raise HTTPException(status_code=500, detail=f"删除会话失败: {str(e)}")

@router.get("/health")
async def documents_health():
    """文档服务健康检查"""
    return {
        "status": "healthy",
        "service": "documents",
        "endpoints": [
            "POST /api/v1/documents/permanent",
            "POST /api/v1/documents/temporary",
            "GET /api/v1/documents/sessions",
            "DELETE /api/v1/documents/sessions/{session_id}"
        ]
    }
