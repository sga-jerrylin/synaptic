'use client';

import React, { useState } from 'react';
import { MessageSquare, Clock, Search, Trash2, Star, MoreHorizontal } from 'lucide-react';

interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: string;
  messageCount: number;
  isStarred: boolean;
}

interface ChatHistoryProps {
  onSelectChat?: (chatId: string) => void;
  currentChatId?: string;
}

const ChatHistory: React.FC<ChatHistoryProps> = ({ onSelectChat, currentChatId }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([
    {
      id: '1',
      title: '关于SGA-CIP平台的介绍',
      lastMessage: '感谢您的详细介绍，我对这个平台有了更好的了解。',
      timestamp: '2024-01-15 14:30',
      messageCount: 12,
      isStarred: true
    },
    {
      id: '2',
      title: '知识图谱构建方法',
      lastMessage: '请问如何优化图谱的查询性能？',
      timestamp: '2024-01-15 10:15',
      messageCount: 8,
      isStarred: false
    },
    {
      id: '3',
      title: '技术架构讨论',
      lastMessage: '这种微服务架构确实很适合我们的需求。',
      timestamp: '2024-01-14 16:45',
      messageCount: 15,
      isStarred: true
    },
    {
      id: '4',
      title: '文档上传问题',
      lastMessage: '现在文档上传功能已经正常工作了。',
      timestamp: '2024-01-14 09:20',
      messageCount: 6,
      isStarred: false
    },
    {
      id: '5',
      title: '模型配置指南',
      lastMessage: 'API密钥配置完成后就可以正常使用了。',
      timestamp: '2024-01-13 15:30',
      messageCount: 10,
      isStarred: false
    }
  ]);

  const filteredChats = chatSessions.filter(chat =>
    chat.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleStar = (chatId: string) => {
    setChatSessions(sessions =>
      sessions.map(session =>
        session.id === chatId
          ? { ...session, isStarred: !session.isStarred }
          : session
      )
    );
  };

  const deleteChat = (chatId: string) => {
    setChatSessions(sessions =>
      sessions.filter(session => session.id !== chatId)
    );
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return '昨天';
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">聊天历史</h2>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索对话..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {filteredChats.length > 0 ? (
          <div className="space-y-1 p-2">
            {filteredChats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => onSelectChat?.(chat.id)}
                className={`group relative p-3 rounded-lg cursor-pointer transition-colors ${
                  currentChatId === chat.id
                    ? 'bg-blue-50 border border-blue-200'
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <MessageSquare className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {chat.title}
                      </h3>
                      {chat.isStarred && (
                        <Star className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                      )}
                    </div>
                    
                    <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                      {chat.lastMessage}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTime(chat.timestamp)}</span>
                      </div>
                      <span>{chat.messageCount} 条消息</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleStar(chat.id);
                      }}
                      className={`p-1 rounded hover:bg-gray-200 transition-colors ${
                        chat.isStarred ? 'text-yellow-500' : 'text-gray-400'
                      }`}
                    >
                      <Star className="w-3 h-3" />
                    </button>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteChat(chat.id);
                      }}
                      className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 rounded hover:bg-gray-200 text-gray-400 transition-colors"
                    >
                      <MoreHorizontal className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <MessageSquare className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? '未找到匹配的对话' : '暂无聊天记录'}
            </h3>
            <p className="text-gray-600 text-sm">
              {searchTerm 
                ? '尝试使用不同的关键词搜索' 
                : '开始新的对话来创建聊天记录'
              }
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          共 {chatSessions.length} 个对话
        </div>
      </div>
    </div>
  );
};

export default ChatHistory;
