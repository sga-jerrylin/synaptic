'use client';

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Bot, 
  Copy, 
  ThumbsUp, 
  ThumbsDown, 
  RotateCcw,
  Database,
  Sparkles,
  Clock,
  FileText,
  ExternalLink
} from 'lucide-react';

interface Source {
  title: string;
  type: 'document' | 'knowledge' | 'temporary';
  excerpt: string;
  confidence: number;
}

interface ChatMessageProps {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isTyping?: boolean;
  sources?: Source[];
  contextMode?: 'core' | 'temporary' | 'mixed';
  onRegenerate?: () => void;
  onFeedback?: (type: 'like' | 'dislike') => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  id,
  type,
  content,
  timestamp,
  isTyping = false,
  sources = [],
  contextMode,
  onRegenerate,
  onFeedback
}) => {
  const [displayedContent, setDisplayedContent] = useState('');
  const [showSources, setShowSources] = useState(false);
  const [copied, setCopied] = useState(false);

  // 打字机效果
  useEffect(() => {
    if (type === 'assistant' && isTyping) {
      let index = 0;
      const timer = setInterval(() => {
        if (index < content.length) {
          setDisplayedContent(content.slice(0, index + 1));
          index++;
        } else {
          clearInterval(timer);
        }
      }, 30);
      return () => clearInterval(timer);
    } else {
      setDisplayedContent(content);
    }
  }, [content, type, isTyping]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  const getContextIcon = () => {
    switch (contextMode) {
      case 'core':
        return <Database className="w-3 h-3 text-blue-500" />;
      case 'temporary':
        return <Clock className="w-3 h-3 text-orange-500" />;
      case 'mixed':
        return <Sparkles className="w-3 h-3 text-purple-500" />;
      default:
        return null;
    }
  };

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'document':
        return <FileText className="w-4 h-4 text-green-500" />;
      case 'knowledge':
        return <Database className="w-4 h-4 text-blue-500" />;
      case 'temporary':
        return <Clock className="w-4 h-4 text-orange-500" />;
      default:
        return <FileText className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className={`flex ${type === 'user' ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex max-w-4xl ${type === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
          ${type === 'user' 
            ? 'bg-gradient-to-br from-blue-500 to-blue-600' 
            : 'bg-gradient-to-br from-gray-700 to-gray-800'
          }
        `}>
          {type === 'user' ? (
            <User className="w-4 h-4 text-white" />
          ) : (
            <Bot className="w-4 h-4 text-white" />
          )}
        </div>

        {/* Message Content */}
        <div className={`flex-1 ${type === 'user' ? 'text-right' : 'text-left'}`}>
          {/* Message Bubble */}
          <div className={`
            inline-block max-w-full px-4 py-3 rounded-2xl shadow-sm
            ${type === 'user'
              ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
              : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white'
            }
          `}>
            {/* Context Mode Indicator */}
            {type === 'assistant' && contextMode && (
              <div className="flex items-center gap-2 mb-2 text-xs text-gray-500 dark:text-gray-400">
                {getContextIcon()}
                <span>
                  {contextMode === 'core' ? '核心知识库' :
                   contextMode === 'temporary' ? '临时上下文' : '混合上下文'}
                </span>
              </div>
            )}

            {/* Message Text */}
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap leading-relaxed">
                {displayedContent}
                {isTyping && displayedContent.length < content.length && (
                  <span className="inline-block w-2 h-5 bg-current animate-pulse ml-1" />
                )}
              </p>
            </div>

            {/* Sources */}
            {sources.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                <button
                  onClick={() => setShowSources(!showSources)}
                  className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                >
                  <FileText className="w-3 h-3" />
                  <span>{sources.length} 个来源</span>
                  <ExternalLink className="w-3 h-3" />
                </button>

                {showSources && (
                  <div className="mt-2 space-y-2">
                    {sources.map((source, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
                      >
                        {getSourceIcon(source.type)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">
                              {source.title}
                            </span>
                            <span className="text-xs text-gray-500 bg-gray-200 dark:bg-gray-600 px-1 rounded">
                              {Math.round(source.confidence * 100)}%
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                            {source.excerpt}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Message Actions */}
          {type === 'assistant' && (
            <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <Copy className="w-3 h-3" />
                {copied ? '已复制' : '复制'}
              </button>
              
              <button
                onClick={() => onFeedback?.('like')}
                className="flex items-center gap-1 hover:text-green-600 transition-colors"
              >
                <ThumbsUp className="w-3 h-3" />
              </button>
              
              <button
                onClick={() => onFeedback?.('dislike')}
                className="flex items-center gap-1 hover:text-red-600 transition-colors"
              >
                <ThumbsDown className="w-3 h-3" />
              </button>
              
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 hover:text-blue-600 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                重新生成
              </button>
            </div>
          )}

          {/* Timestamp */}
          <div className={`text-xs text-gray-400 mt-1 ${type === 'user' ? 'text-right' : 'text-left'}`}>
            {timestamp.toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;