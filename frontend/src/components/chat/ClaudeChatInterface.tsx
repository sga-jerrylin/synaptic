'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Zap, Plus, RotateCcw } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ClaudeChatInterfaceProps {
  className?: string;
  chatId?: string;
  sessionId?: string;
}

const ClaudeChatInterface: React.FC<ClaudeChatInterfaceProps> = ({
  className = '',
  chatId,
  sessionId
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasTemporaryFiles, setHasTemporaryFiles] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    "创建一个关于新诺迪克的财务分析并在图表中绘制数据",
    "从雅虎财经找到特斯拉的股价发展，绘制并分析",
    "分析我的数据并找出关键趋势"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 检测是否有临时文件
  useEffect(() => {
    if (sessionId) {
      // 这里可以调用API检查当前会话是否有临时文件
      // 暂时模拟检测逻辑
      const checkTemporaryFiles = () => {
        const tempFiles = localStorage.getItem(`temp_files_${sessionId}`);
        setHasTemporaryFiles(!!tempFiles);
      };

      checkTemporaryFiles();

      // 监听存储变化
      const handleStorageChange = () => checkTemporaryFiles();
      window.addEventListener('storage', handleStorageChange);

      return () => {
        window.removeEventListener('storage', handleStorageChange);
      };
    }
  }, [sessionId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/v1/qa/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: userMessage.content,
          search_limit: 5,
          session_id: sessionId || undefined,
          include_temporary: hasTemporaryFiles
        }),
      });

      const result = await response.json();

      let content = result.answer || '抱歉，我无法处理您的请求。';

      // 如果有来源信息，添加到回答中
      if (result.sources && result.sources.length > 0) {
        content += '\n\n**信息来源：**\n';
        result.sources.forEach((source: string, index: number) => {
          const isTemporary = source.includes('temp_') || source.includes('临时');
          content += `${index + 1}. ${source} ${isTemporary ? '(临时文件)' : '(核心知识库)'}\n`;
        });
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: content,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: '抱歉，发生了错误。请稍后再试。',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
    textareaRef.current?.focus();
  };

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue]);

  return (
    <div className={`flex flex-col h-full bg-white ${className}`}>
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          // Empty State
          <div className="flex flex-col items-center justify-center h-full px-6">
            <div className="max-w-2xl w-full text-center">
              <div className="mb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  您想要做什么？
                </h2>
                <p className="text-gray-600">
                  我可以帮助您分析文档、回答问题或探索知识图谱
                </p>
              </div>

              {/* Suggestions */}
              <div className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full p-4 text-left bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-200 hover:border-gray-300 transition-all duration-200 group"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                        <Plus className="w-4 h-4 text-blue-600" />
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {suggestion}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          // Messages
          <div className="px-6 py-4 space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-3xl ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white rounded-2xl rounded-br-md'
                      : 'bg-gray-100 text-gray-900 rounded-2xl rounded-bl-md'
                  } px-4 py-3`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-sm text-gray-600">AI 正在思考...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4">
        {/* 临时文件状态提示 */}
        {hasTemporaryFiles && (
          <div className="max-w-4xl mx-auto mb-3">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-center space-x-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-orange-700">
                当前会话包含临时文件，AI将同时搜索核心知识库和临时文件
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <div className="relative bg-gray-50 rounded-2xl border border-gray-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="输入您的问题..."
              className="w-full px-4 py-3 pr-12 bg-transparent border-none outline-none resize-none text-gray-900 placeholder-gray-500"
              rows={1}
              style={{ minHeight: '48px', maxHeight: '200px' }}
            />
            
            <div className="absolute right-2 bottom-2 flex items-center space-x-2">
              <button
                type="button"
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-2 px-2">
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span>按 Enter 发送，Shift + Enter 换行</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                type="button"
                className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
              >
                默认
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClaudeChatInterface;
