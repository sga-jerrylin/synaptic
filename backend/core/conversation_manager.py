"""
对话管理器
负责管理多轮对话的上下文和记忆
"""

import json
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from dataclasses import dataclass, asdict
from pathlib import Path

logger = logging.getLogger(__name__)

@dataclass
class ChatMessage:
    """聊天消息"""
    role: str  # "user", "assistant", "system"
    content: str
    timestamp: datetime
    session_id: str
    metadata: Optional[Dict[str, Any]] = None

@dataclass
class ConversationSession:
    """对话会话"""
    session_id: str
    created_at: datetime
    last_activity: datetime
    messages: List[ChatMessage]
    metadata: Optional[Dict[str, Any]] = None

class ConversationManager:
    """对话管理器"""
    
    def __init__(self, storage_path: str = "data/conversations.json", max_sessions: int = 100):
        """
        初始化对话管理器
        
        Args:
            storage_path: 存储路径
            max_sessions: 最大会话数
        """
        self.storage_path = Path(storage_path)
        self.max_sessions = max_sessions
        self.sessions: Dict[str, ConversationSession] = {}
        
        # 确保存储目录存在
        self.storage_path.parent.mkdir(parents=True, exist_ok=True)
        
        # 加载现有会话
        self.load_sessions()
    
    def load_sessions(self):
        """加载会话数据"""
        try:
            if self.storage_path.exists():
                with open(self.storage_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                
                for session_data in data.get('sessions', []):
                    session = ConversationSession(
                        session_id=session_data['session_id'],
                        created_at=datetime.fromisoformat(session_data['created_at']),
                        last_activity=datetime.fromisoformat(session_data['last_activity']),
                        messages=[
                            ChatMessage(
                                role=msg['role'],
                                content=msg['content'],
                                timestamp=datetime.fromisoformat(msg['timestamp']),
                                session_id=msg['session_id'],
                                metadata=msg.get('metadata')
                            ) for msg in session_data['messages']
                        ],
                        metadata=session_data.get('metadata')
                    )
                    self.sessions[session.session_id] = session
                
                logger.info(f"加载了 {len(self.sessions)} 个对话会话")
        except Exception as e:
            logger.error(f"加载会话数据失败: {e}")
            self.sessions = {}
    
    def save_sessions(self):
        """保存会话数据"""
        try:
            # 清理过期会话
            self._cleanup_old_sessions()
            
            data = {
                'sessions': [
                    {
                        'session_id': session.session_id,
                        'created_at': session.created_at.isoformat(),
                        'last_activity': session.last_activity.isoformat(),
                        'messages': [
                            {
                                'role': msg.role,
                                'content': msg.content,
                                'timestamp': msg.timestamp.isoformat(),
                                'session_id': msg.session_id,
                                'metadata': msg.metadata
                            } for msg in session.messages
                        ],
                        'metadata': session.metadata
                    } for session in self.sessions.values()
                ]
            }
            
            with open(self.storage_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
                
        except Exception as e:
            logger.error(f"保存会话数据失败: {e}")
    
    def _cleanup_old_sessions(self):
        """清理过期会话"""
        # 删除7天前的会话
        cutoff_time = datetime.now() - timedelta(days=7)
        old_sessions = [
            session_id for session_id, session in self.sessions.items()
            if session.last_activity < cutoff_time
        ]
        
        for session_id in old_sessions:
            del self.sessions[session_id]
        
        # 如果会话数量超过限制，删除最旧的会话
        if len(self.sessions) > self.max_sessions:
            sorted_sessions = sorted(
                self.sessions.items(),
                key=lambda x: x[1].last_activity
            )
            
            sessions_to_remove = len(self.sessions) - self.max_sessions
            for session_id, _ in sorted_sessions[:sessions_to_remove]:
                del self.sessions[session_id]
    
    def get_or_create_session(self, session_id: str) -> ConversationSession:
        """获取或创建会话"""
        if session_id not in self.sessions:
            self.sessions[session_id] = ConversationSession(
                session_id=session_id,
                created_at=datetime.now(),
                last_activity=datetime.now(),
                messages=[]
            )
        
        return self.sessions[session_id]
    
    def add_message(self, session_id: str, role: str, content: str, metadata: Optional[Dict[str, Any]] = None):
        """添加消息到会话"""
        session = self.get_or_create_session(session_id)
        
        message = ChatMessage(
            role=role,
            content=content,
            timestamp=datetime.now(),
            session_id=session_id,
            metadata=metadata
        )
        
        session.messages.append(message)
        session.last_activity = datetime.now()
        
        # 限制消息数量（保留最近50条）
        if len(session.messages) > 50:
            session.messages = session.messages[-50:]
        
        # 保存到文件
        self.save_sessions()
        
        logger.debug(f"添加消息到会话 {session_id}: {role} - {content[:50]}...")
    
    def get_conversation_history(self, session_id: str, limit: int = 10) -> List[ChatMessage]:
        """获取对话历史"""
        if session_id not in self.sessions:
            return []
        
        session = self.sessions[session_id]
        return session.messages[-limit:] if limit > 0 else session.messages
    
    def get_context_for_llm(self, session_id: str, limit: int = 6) -> List[Dict[str, str]]:
        """获取用于LLM的上下文格式"""
        history = self.get_conversation_history(session_id, limit)
        
        # 转换为LLM格式
        context = []
        for msg in history:
            if msg.role in ["user", "assistant"]:
                context.append({
                    "role": msg.role,
                    "content": msg.content
                })
        
        return context
    
    def clear_session(self, session_id: str):
        """清空会话"""
        if session_id in self.sessions:
            del self.sessions[session_id]
            self.save_sessions()
            logger.info(f"清空会话: {session_id}")
    
    def get_session_summary(self, session_id: str) -> Dict[str, Any]:
        """获取会话摘要"""
        if session_id not in self.sessions:
            return {"exists": False}
        
        session = self.sessions[session_id]
        return {
            "exists": True,
            "session_id": session_id,
            "created_at": session.created_at.isoformat(),
            "last_activity": session.last_activity.isoformat(),
            "message_count": len(session.messages),
            "recent_messages": [
                {
                    "role": msg.role,
                    "content": msg.content[:100] + "..." if len(msg.content) > 100 else msg.content,
                    "timestamp": msg.timestamp.isoformat()
                } for msg in session.messages[-3:]
            ]
        }

# 全局对话管理器实例
_conversation_manager: Optional[ConversationManager] = None

def get_conversation_manager() -> ConversationManager:
    """获取对话管理器实例"""
    global _conversation_manager
    if _conversation_manager is None:
        _conversation_manager = ConversationManager()
    return _conversation_manager
