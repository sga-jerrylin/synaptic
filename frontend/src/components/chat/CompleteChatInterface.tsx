'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  RotateCcw,
  Settings,
  Download,
  Trash2,
  MessageSquare,
  Zap,
  TrendingUp,
  Clock,
  Users
} from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import ContextSelector from './ContextSelector';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  contextMode: 'core' | 'mixed' | 'temporary';
  sources?: Array<{
    title: string;
    type: 'document' | 'knowledge' | 'temporary';
    excerpt: string;
    confidence: number;
  }>;
  isTyping?: boolean;
}

interface AttachedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}

const CompleteChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [contextMode, setContextMode] = useState<'core' | 'mixed' | 'temporary'>('mixed');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    messagesCount: 0,
    duration: '00:00',
    tokensUsed: 0
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<Date>(new Date());

  // 滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 更新会话统计
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const diff = now.getTime() - startTimeRef.current.getTime();
      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setSessionStats(prev => ({
        ...prev,
        duration: `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 发送消息
  const handleSendMessage = async (content: string, files?: AttachedFile[]) => {
    if (!content.trim() && (!files || files.length === 0)) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: content,
      timestamp: new Date(),
      contextMode
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // 模拟API调用
      const response = await fetch('http://localhost:8000/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content,
          context_mode: contextMode,
          files: files?.map(f => ({ name: f.name, type: f.type }))
        }),
      });

      if (response.ok) {
        const data = await response.json();
        
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          content: data.response || '抱歉，我现在无法处理您的请求。请稍后再试。',
          timestamp: new Date(),
          contextMode,
          sources: data.sources || [],
          isTyping: true
        };

        setMessages(prev => [...prev, assistantMessage]);
        
        // 模拟打字机效果完成后停止typing状态
        setTimeout(() => {
          setMessages(prev => 
            prev.map(msg => 
              msg.id === assistantMessage.id 
                ? { ...msg, isTyping: false }
                : msg
            )
          );
        }, assistantMessage.content.length * 30 + 1000);

      } else {
        throw new Error('API请求失败');
      }
    } catch (error) {
      console.error('发送消息失败:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: '抱歉，我遇到了一些技术问题。请检查网络连接或稍后再试。',
        timestamp: new Date(),
        contextMode
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setSessionStats(prev => ({
        ...prev,
        messagesCount: prev.messagesCount + 1,
        tokensUsed: prev.tokensUsed + Math.floor(Math.random() * 100) + 50
      }));
    }
  };

  // 重新生成回答
  const handleRegenerate = (messageId: string) => {
    const messageIndex = messages.findIndex(m => m.id === messageId);
    if (messageIndex === -1) return;

    const userMessage = messages[messageIndex - 1];
    if (userMessage && userMessage.type === 'user') {
      // 移除当前的AI回答
      setMessages(prev => prev.filter(m => m.id !== messageId));
      // 重新发送用户消息
      handleSendMessage(userMessage.content);
    }
  };

  // 消息反馈
  const handleFeedback = (messageId: string, type: 'like' | 'dislike') => {
    console.log(`Message ${messageId} feedback: ${type}`);
    // 这里可以发送反馈到服务器
  };

  // 清空对话
  const clearChat = () => {
    setMessages([]);
    setSessionStats({
      messagesCount: 0,
      duration: '00:00',
      tokensUsed: 0
    });
    startTimeRef.current = new Date();
  };

  // 导出对话
  const exportChat = () => {
    const chatData = {
      timestamp: new Date().toISOString(),
      contextMode,
      messages: messages.map(m => ({
        type: m.type,
        content: m.content,
        timestamp: m.timestamp.toISOString(),
        sources: m.sources
      })),
      stats: sessionStats
    };

    const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const quickActions = [
    '总结最新上传的文档',
    '分析知识图谱中的关键实体',
    '查找相关技术文档',
    '生成项目报告',
    '解释核心概念',
    '对比不同方案'
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900">
      {/* 上下文选择器 */}
      <ContextSelector
        selectedMode={contextMode}
        onModeChange={setContextMode}
      />

      {/* 聊天头部 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold text-gray-900 dark:text-white">智能对话</h3>
          </div>
          
          {/* 会话统计 */}
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <MessageSquare className="w-4 h-4" />
              <span>{sessionStats.messagesCount}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{sessionStats.duration}</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4" />
              <span>{sessionStats.tokensUsed}</span>
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center gap-2">
          <button
            onClick={exportChat}
            disabled={messages.length === 0}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="导出对话"
          >
            <Download className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
          
          <button
            onClick={clearChat}
            disabled={messages.length === 0}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="清空对话"
          >
            <Trash2 className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
          
          <button
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="设置"
          >
            <Settings className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
        </div>
      </div>

      {/* 消息区域 */}
      <div className="flex-1 overflow-y-auto p-6">
        {messages.length === 0 ? (
          /* 欢迎界面 */
          <div className="max-w-4xl mx-auto">
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                开始您的智能对话
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
                我是您的AI助手，基于{contextMode === 'core' ? '核心知识库' : contextMode === 'mixed' ? '混合上下文' : '临时会话'}为您提供准确的答案。
                您可以问我任何关于文档、知识图谱或技术问题。
              </p>
              
              {/* 快速操作 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl mx-auto">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => handleSendMessage(action)}
                    className="p-4 text-left bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 
                              hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all duration-200
                              group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors">
                        <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                          {action}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* 消息列表 */
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                {...message}
                onRegenerate={() => handleRegenerate(message.id)}
                onFeedback={(type) => handleFeedback(message.id, type)}
              />
            ))}
            
            {/* 加载指示器 */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-gray-700 to-gray-800 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  </div>
                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">AI正在思考...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <ChatInput
        onSendMessage={handleSendMessage}
        disabled={isLoading}
        placeholder={`向${contextMode === 'core' ? '核心知识库' : contextMode === 'mixed' ? '混合上下文' : '临时会话'}提问...`}
      />
    </div>
  );
};

export default CompleteChatInterface;