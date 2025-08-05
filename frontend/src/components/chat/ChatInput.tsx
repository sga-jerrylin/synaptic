'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Paperclip, 
  Mic, 
  Square, 
  Smile,
  Image,
  FileText,
  X,
  Loader2
} from 'lucide-react';

interface AttachedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  uploadResult?: any;
  uploadError?: string;
  analysisResult?: {
    file_id: string;
    entities: any[];
    relations: any[];
    graph_data: any;
    content_preview: string;
  };
}

interface ChatInputProps {
  onSendMessage: (message: string, files?: AttachedFile[]) => void;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
}

const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  disabled = false,
  placeholder = "输入您的问题...",
  maxLength = 2000
}) => {
  const [message, setMessage] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 调试：检查ref是否正确设置
  useEffect(() => {
    console.log('ChatInput组件已挂载');
    console.log('fileInputRef.current:', fileInputRef.current);
    console.log('textareaRef.current:', textareaRef.current);
  }, []);

  // 自动调整文本框高度
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, [message]);

  const handleSend = () => {
    if (!message.trim() && attachedFiles.length === 0) return;
    if (disabled) return;

    onSendMessage(message.trim(), attachedFiles);
    setMessage('');
    setAttachedFiles([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('文件选择事件触发', e.target.files);
    const files = Array.from(e.target.files || []);
    if (files.length === 0) {
      console.log('没有选择文件');
      return;
    }

    console.log('开始处理文件:', files.map(f => f.name));
    setIsUploading(true);
    
    try {
      const newFiles: AttachedFile[] = await Promise.all(
        files.map(async (file) => {
          console.log('开始上传文件:', file.name);

          // 上传文件到后端
          const formData = new FormData();
          formData.append('file', file);

          try {
            // 使用新的文件分析接口
            const response = await fetch('http://localhost:8000/api/v1/enhanced-chat/upload-and-analyze', {
              method: 'POST',
              body: formData,
            });

            if (!response.ok) {
              throw new Error(`分析失败: ${response.statusText}`);
            }

            const result = await response.json();
            console.log('文件分析成功:', result);

            return {
              id: result.file_id || Date.now().toString() + Math.random().toString(36).substr(2, 9),
              name: file.name,
              size: file.size,
              type: file.type,
              url: URL.createObjectURL(file),
              uploadResult: result,
              analysisResult: result // 保存分析结果
            };
          } catch (uploadError) {
            console.error('文件上传失败:', uploadError);
            // 即使上传失败，也保留文件在界面中，但标记为失败
            return {
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
              name: file.name,
              size: file.size,
              type: file.type,
              url: URL.createObjectURL(file),
              uploadError: uploadError instanceof Error ? uploadError.message : '上传失败'
            };
          }
        })
      );

      setAttachedFiles(prev => [...prev, ...newFiles]);
    } catch (error) {
      console.error('文件上传失败:', error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeFile = (fileId: string) => {
    setAttachedFiles(prev => {
      const file = prev.find(f => f.id === fileId);
      if (file?.url) {
        URL.revokeObjectURL(file.url);
      }
      return prev.filter(f => f.id !== fileId);
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return <Image className="w-4 h-4" />;
    }
    return <FileText className="w-4 h-4" />;
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // 这里可以添加语音录制逻辑
  };

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
      {/* 测试按钮 - 完全独立 */}
      <div className="mb-4 p-2 bg-yellow-100 border border-yellow-300 rounded">
        <p className="text-sm text-yellow-800 mb-2">调试：独立测试按钮</p>
        <button
          onClick={() => {
            console.log('🔥 独立测试按钮被点击了！');
            alert('独立测试按钮工作正常！');
            if (fileInputRef.current) {
              fileInputRef.current.click();
            }
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          style={{ zIndex: 9999 }}
        >
          🔥 测试文件上传
        </button>
      </div>
      {/* 附件预览 */}
      {attachedFiles.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {attachedFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg px-3 py-2 text-sm"
            >
              {getFileIcon(file.type)}
              <span className="text-gray-700 dark:text-gray-300 truncate max-w-32">
                {file.name}
              </span>
              <span className="text-gray-500 text-xs">
                {formatFileSize(file.size)}
              </span>
              {file.uploadResult && (
                <span className="text-green-500 text-xs">✓</span>
              )}
              {file.uploadError && (
                <span className="text-red-500 text-xs" title={file.uploadError}>✗</span>
              )}
              <button
                onClick={() => removeFile(file.id)}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 输入区域 */}
      <div className="flex items-end gap-3">
        {/* 文本输入 */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            disabled={disabled}
            maxLength={maxLength}
            className="w-full px-4 py-3 pr-16 border border-gray-300 dark:border-gray-600 rounded-xl 
                      bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white
                      focus:ring-2 focus:ring-blue-500 focus:border-transparent
                      resize-none transition-all duration-200 placeholder-gray-400
                      disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ minHeight: '48px', maxHeight: '120px' }}
            rows={1}
          />
          
          {/* 右侧按钮组 */}
          <div className="absolute right-3 bottom-3 flex items-center gap-2" style={{ zIndex: 10 }}>
            {/* 表情按钮 */}
            <button
              type="button"
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 
                        hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              title="添加表情"
            >
              <Smile className="w-4 h-4" />
            </button>

            {/* 语音按钮 */}
            <button
              type="button"
              onClick={toggleRecording}
              className={`p-1.5 rounded-lg transition-colors ${
                isRecording 
                  ? 'bg-red-500 text-white' 
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
              title={isRecording ? '停止录音' : '语音输入'}
            >
              {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* 附件按钮 */}
            <button
              type="button"
              onClick={(e) => {
                console.log('=== 文件上传按钮点击事件 ===');
                console.log('事件对象:', e);
                console.log('按钮是否禁用:', isUploading);
                console.log('fileInputRef.current:', fileInputRef.current);

                e.preventDefault();
                e.stopPropagation();

                if (fileInputRef.current) {
                  console.log('准备触发文件选择...');
                  try {
                    fileInputRef.current.click();
                    console.log('文件选择已触发');
                  } catch (error) {
                    console.error('触发文件选择失败:', error);
                  }
                } else {
                  console.error('fileInputRef.current 为空!');
                  // 备用方案：创建临时文件输入
                  const tempInput = document.createElement('input');
                  tempInput.type = 'file';
                  tempInput.multiple = true;
                  tempInput.accept = '.txt,.pdf,.doc,.docx,.md,.json,.csv,.xlsx,.png,.jpg,.jpeg,.gif,.webp';
                  tempInput.onchange = (e) => {
                    console.log('临时文件输入触发');
                    handleFileSelect(e as any);
                  };
                  tempInput.click();
                }
              }}
              disabled={isUploading}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300
                        hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors
                        disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer
                        relative"
              title="添加附件"
              style={{
                pointerEvents: 'auto',
                zIndex: 20,
                position: 'relative',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.3)'
              }}
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Paperclip className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* 发送按钮 */}
        <button
          onClick={handleSend}
          disabled={disabled || (!message.trim() && attachedFiles.length === 0)}
          className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl 
                    hover:from-blue-600 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400
                    disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl
                    transform hover:scale-105 active:scale-95"
          title="发送消息 (Enter)"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      {/* 字符计数和提示 */}
      <div className="flex items-center justify-between mt-3 text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-4">
          <span>按 Enter 发送，Shift + Enter 换行</span>
          {isRecording && (
            <span className="flex items-center gap-1 text-red-500">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              正在录音...
            </span>
          )}
        </div>
        <span className={message.length > maxLength * 0.9 ? 'text-orange-500' : ''}>
          {message.length}/{maxLength}
        </span>
      </div>

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".txt,.pdf,.doc,.docx,.md,.json,.csv,.xlsx,.png,.jpg,.jpeg,.gif,.webp"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        onClick={() => console.log('文件输入被点击')}
      />
    </div>
  );
};

export default ChatInput;