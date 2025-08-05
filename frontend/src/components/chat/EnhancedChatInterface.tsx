'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Paperclip,
  Mic,
  Square,
  RotateCcw,
  Database,
  Clock,
  Sparkles,
  Brain,
  FileText,
  Zap,
  Bot,
  User,
  Users,
  Activity,
  Network,
  Edit
} from 'lucide-react';

interface Message {
  id: number;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  files?: { name: string; size: number }[];
  agentSteps?: AgentStep[];
}

interface AgentStep {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  icon: string;
  duration?: number;
}

interface GraphNode {
  id: string;
  name: string;
  type: string;
  value: number;
  color: string;
}

interface GraphLink {
  source: string;
  target: string;
  type: string;
}

interface EnhancedChatInterfaceProps {
  className?: string;
}

const iconMap: { [key: string]: React.ComponentType<any> } = {
  Bot,
  User,
  FileText,
  Activity,
  Network,
  Brain,
  Database,
  Sparkles,
  Edit
};

// 根据问题内容和上下文智能生成相关的智能体步骤
const generateIntelligentAgentSteps = (question: string, hasFiles: boolean = false): AgentStep[] => {
  const steps: AgentStep[] = [];
  const lowerQuestion = question.toLowerCase();

  // 基础智能体（总是包含）
  steps.push({
    id: 'intent-analysis',
    name: '意图分析智能体',
    description: '正在分析您的问题意图和需求...',
    status: 'pending',
    icon: 'Brain'
  });

  // 如果有文件上传，自动添加文件识别智能体
  if (hasFiles) {
    steps.push({
      id: 'file-recognition',
      name: '文件识别智能体',
      description: '正在识别和解析上传的文件内容...',
      status: 'pending',
      icon: 'FileText'
    });
  }

  // 根据问题内容添加相关智能体
  if (lowerQuestion.includes('文档') || lowerQuestion.includes('文件') || lowerQuestion.includes('上传') || hasFiles) {
    steps.push({
      id: 'document-processor',
      name: '文档处理智能体',
      description: '正在处理和分析相关文档...',
      status: 'pending',
      icon: 'FileText'
    });
  }

  // 如果涉及知识图谱或有文件上传，自动添加实时图谱生成智能体
  if (lowerQuestion.includes('知识图谱') || lowerQuestion.includes('关系') || lowerQuestion.includes('实体') || hasFiles) {
    steps.push({
      id: 'knowledge-graph',
      name: '实时图谱生成智能体',
      description: '正在构建和更新知识图谱...',
      status: 'pending',
      icon: 'Network'
    });
  }

  if (lowerQuestion.includes('搜索') || lowerQuestion.includes('查找') || lowerQuestion.includes('检索')) {
    steps.push({
      id: 'search-agent',
      name: '智能搜索智能体',
      description: '正在搜索相关信息...',
      status: 'pending',
      icon: 'Database'
    });
  }

  // 如果涉及写作或生成内容
  if (lowerQuestion.includes('写') || lowerQuestion.includes('生成') || lowerQuestion.includes('创建') || lowerQuestion.includes('总结')) {
    steps.push({
      id: 'writing-agent',
      name: '智能写作智能体',
      description: '正在生成高质量的内容...',
      status: 'pending',
      icon: 'Edit'
    });
  }

  // 总是包含回答生成智能体
  steps.push({
    id: 'answer-generator',
    name: 'DeepSeek智能体',
    description: '正在基于分析结果生成回答...',
    status: 'pending',
    icon: 'Sparkles'
  });

  return steps;
};

const EnhancedChatInterface: React.FC<EnhancedChatInterfaceProps> = ({ className = '' }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentAgentSteps, setCurrentAgentSteps] = useState<AgentStep[]>([]);
  const [showGraph, setShowGraph] = useState(false);
  const [graphNodes, setGraphNodes] = useState<GraphNode[]>([]);
  const [graphLinks, setGraphLinks] = useState<GraphLink[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [streamingContent, setStreamingContent] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const streamingTimeoutRef = useRef<number | null>(null);

  // 修复Hydration错误
  useEffect(() => {
    setIsClient(true);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 获取知识图谱数据
  const fetchGraphData = async () => {
    try {
      const response = await fetch('/api/v1/graphs/permanent');
      if (response.ok) {
        const data = await response.json();
        if (data.nodes && data.edges) {
          setGraphNodes(data.nodes);
          setGraphLinks(data.edges);
          console.log('知识图谱数据已更新:', data);
        }
      }
    } catch (error) {
      console.error('获取知识图谱数据失败:', error);
    }
  };

  // 组件挂载时获取图谱数据
  useEffect(() => {
    fetchGraphData();
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    // 保存当前输入值，用于智能体步骤生成
    const currentInput = inputValue;

    const userMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    const aiMessage: Message = {
      id: Date.now() + 1,
      type: 'ai',
      content: '',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage, aiMessage]);
    setInputValue('');
    setIsLoading(true);

    // 立即显示智能体步骤，不等待后端事件
    const hasFiles = userMessage.files && userMessage.files.length > 0;
    const immediateSteps = generateIntelligentAgentSteps(currentInput, hasFiles);
    console.log('立即设置智能体步骤:', immediateSteps);
    setCurrentAgentSteps(immediateSteps);

    // 立即开始智能体动画
    immediateSteps.forEach((step, index) => {
      setTimeout(() => {
        console.log('立即激活智能体:', step.name);
        setCurrentAgentSteps(prev =>
          prev.map(s => s.id === step.id ? { ...s, status: 'running' } : s)
        );

        setTimeout(() => {
          console.log('立即完成智能体:', step.name);
          setCurrentAgentSteps(prev =>
            prev.map(s => s.id === step.id ? { ...s, status: 'completed', duration: 800 + Math.random() * 400 } : s)
          );
        }, 1000 + index * 500);
      }, index * 800);
    });

    const aiMessageId = aiMessage.id;

    try {
      // 开始时立即显示智能体协同处理
      const hasUploadedFiles = userMessage.files && userMessage.files.length > 0;
      const intelligentSteps = generateIntelligentAgentSteps(currentInput, hasUploadedFiles);
      console.log('立即设置智能体步骤:', intelligentSteps);

      setCurrentAgentSteps(intelligentSteps);

      // 模拟智能体步骤进度
      intelligentSteps.forEach((step, index) => {
        setTimeout(() => {
          console.log('立即激活智能体:', step.name);
          setCurrentAgentSteps(prev =>
            prev.map(s => s.id === step.id ? { ...s, status: 'running' } : s)
          );
        }, index * 500);
      });

      const response = await fetch('/api/v1/qa/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: currentInput,
          session_id: null,
          search_limit: 10,
          include_metadata: true
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      // 处理QA API的响应
      if (result.status === 'success') {
        // 完成所有智能体步骤
        setTimeout(() => {
          setCurrentAgentSteps(prev =>
            prev.map(s => ({ ...s, status: 'completed', duration: 800 + Math.random() * 400 }))
          );
        }, 2000);

        // 显示最终答案
        setTimeout(() => {
          let content = result.answer || '抱歉，我无法处理您的请求。';

          // 如果有来源信息，添加到回答中
          if (result.sources && Object.keys(result.sources).length > 0) {
            content += '\n\n**信息来源：**\n';
            Object.entries(result.sources).forEach(([key, value], index) => {
              content += `${index + 1}. ${key}\n`;
            });
          }

          setMessages(prev => prev.map(msg =>
            msg.id === aiMessageId
              ? { ...msg, content, isComplete: true }
              : msg
          ));

          setCurrentAgentSteps([]);
          setIsLoading(false);
        }, 3000);
      } else {
        throw new Error(result.error || '处理请求时出现错误');
      }

    } catch (error) {
      console.error('发送消息失败:', error);
      const errorMessage = error instanceof Error 
        ? `抱歉，处理您的请求时出现了错误：${error.message}。请检查网络连接后重试。`
        : '抱歉，处理您的请求时出现了未知错误。请稍后再试。';
        
      setMessages(prev =>
        prev.map(msg =>
          msg.id === aiMessageId
            ? { ...msg, content: errorMessage }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const toggleGraph = () => {
    setShowGraph(!showGraph);
  };

  // 防止Hydration错误
  if (!isClient) {
    return (
      <div className="h-full flex flex-col bg-white">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-gray-500">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="border-b border-gray-200 p-4 bg-white sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">智能问答</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleGraph}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                showGraph 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Network className="w-4 h-4" />
              <span>实时知识图谱</span>
              {graphNodes.length > 0 && (
                <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                  {graphNodes.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 已上传文件显示 */}
      {uploadedFiles.length > 0 && (
        <div className="border-b border-gray-200 p-4 bg-blue-50">
          <div className="flex items-center gap-2 text-sm text-blue-700">
            <span className="font-medium">📄 已上传文件:</span>
            <div className="flex flex-wrap gap-2">
              {uploadedFiles.map((filename, index) => (
                <span key={index} className="px-2 py-1 bg-blue-100 rounded text-xs">
                  {filename}
                </span>
              ))}
            </div>
            <span className="text-xs text-blue-600">
              (文件内容已加入知识库，回答时会自动引用相关内容)
            </span>
          </div>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <div className={`${showGraph ? 'w-1/2' : 'w-full'} flex flex-col`}>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div
                key={`${message.id}-${index}`}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <div className="flex items-center space-x-2 mb-1">
                    {message.type === 'user' ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                    <span className="text-sm font-medium">
                      {message.type === 'user' ? '您' : 'AI助手'}
                    </span>
                  </div>
                  {message.content && (
                    <p className="text-sm">
                      {message.content}
                    </p>
                  )}
                </div>
              </div>
            ))}

            <AnimatePresence>
              {currentAgentSteps.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200"
                >
                  <div className="flex items-center space-x-2 mb-3">
                    <Users className="w-5 h-5 text-blue-600" />
                    <h3 className="font-medium text-blue-900">多智能体协同处理中...</h3>
                  </div>
                  <div className="space-y-3">
                    {currentAgentSteps.map((step) => {
                      const Icon = typeof step.icon === 'string' ? iconMap[step.icon] || Bot : step.icon;
                      return (
                        <div key={step.id} className="flex items-center space-x-3">
                          <div className={`p-2 rounded-full ${
                            step.status === 'completed' ? 'bg-green-100' :
                            step.status === 'running' ? 'bg-blue-100' :
                            'bg-gray-100'
                          }`}>
                            <Icon className={`w-4 h-4 ${
                              step.status === 'completed' ? 'text-green-600' :
                              step.status === 'running' ? 'text-blue-600' :
                              'text-gray-600'
                            }`} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{step.name}</p>
                            <p className="text-xs text-gray-600">{step.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-gray-200 p-4 bg-white">
            <div className="flex items-end space-x-2">
              {/* 文件上传按钮 */}
              <button
                onClick={() => {
                  console.log('🔥 文件上传按钮被点击！');
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.multiple = true;
                  input.accept = '.txt,.pdf,.doc,.docx,.md,.json,.csv,.xlsx,.png,.jpg,.jpeg,.gif,.webp';
                  input.onchange = async (e) => {
                    const files = Array.from((e.target as HTMLInputElement).files || []);
                    console.log('选择的文件:', files);

                    setIsUploading(true);

                    for (const file of files) {
                      console.log('开始上传文件:', file.name);
                      const formData = new FormData();
                      formData.append('file', file);

                      try {
                        const response = await fetch('/api/v1/documents/temporary', {
                          method: 'POST',
                          body: formData,
                        });

                        if (response.ok) {
                          const result = await response.json();
                          console.log('文件上传成功:', result);

                          // 添加到已上传文件列表
                          setUploadedFiles(prev => [...prev, file.name]);

                          // 添加系统消息
                          const systemMessage = {
                            id: Date.now(),
                            type: 'system' as const,
                            content: `📄 文件 "${file.name}" 已上传并处理完成，知识图谱正在更新中...`,
                            timestamp: new Date()
                          };
                          setMessages(prev => [...prev, systemMessage]);

                          // 触发知识图谱更新
                          setTimeout(() => {
                            fetchGraphData();
                          }, 2000);

                        } else {
                          console.error('文件上传失败');
                          const errorMessage = {
                            id: Date.now(),
                            type: 'system' as const,
                            content: `❌ 文件 "${file.name}" 上传失败`,
                            timestamp: new Date()
                          };
                          setMessages(prev => [...prev, errorMessage]);
                        }
                      } catch (error) {
                        console.error('上传错误:', error);
                        const errorMessage = {
                          id: Date.now(),
                          type: 'system' as const,
                          content: `❌ 文件 "${file.name}" 上传出错: ${error}`,
                          timestamp: new Date()
                        };
                        setMessages(prev => [...prev, errorMessage]);
                      }
                    }

                    setIsUploading(false);
                  };
                  input.click();
                }}
                disabled={isUploading}
                className={`p-2 rounded-lg transition-colors ${
                  isUploading
                    ? 'text-blue-500 bg-blue-50'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title={isUploading ? '正在上传...' : '上传文件'}
              >
                {isUploading ? (
                  <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Paperclip className="w-5 h-5" />
                )}
              </button>

              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="输入您的问题..."
                className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                rows={1}
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {showGraph && (
          <div className="w-1/2 border-l border-gray-200 bg-gray-50">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">实时知识图谱</h3>
              <div className="bg-white rounded-lg border p-4 h-96">
                {graphNodes.length > 0 ? (
                  <div className="text-center">
                    <Network className="w-12 h-12 text-blue-500 mx-auto mb-2" />
                    <p className="text-gray-700 font-medium">知识图谱已生成</p>
                    <p className="text-sm text-gray-500 mt-2">
                      节点数: {graphNodes.length} | 关系数: {graphLinks.length}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <Network className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500">暂无图谱数据</p>
                      <p className="text-sm text-gray-400">上传文档后将自动生成</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedChatInterface;
