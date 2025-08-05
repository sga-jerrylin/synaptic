'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  Brain,
  Network,
  MessageSquare,
  Eye,
  Download,
  Trash2,
  RefreshCw,
  Zap
} from 'lucide-react';

interface AnalysisResult {
  file_id: string;
  filename: string;
  content_preview: string;
  content_length: number;
  entities: Entity[];
  relations: Relation[];
  graph_data: GraphData;
  analysis_status: string;
  processed_doc_id: string;
}

interface Entity {
  id: string;
  text: string;
  label: string;
  start_pos: number;
  end_pos: number;
  confidence: number;
  metadata: any;
}

interface Relation {
  id: string;
  source_entity_id: string;
  target_entity_id: string;
  relation_type: string;
  confidence: number;
  context: string;
  metadata: any;
}

interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

interface GraphNode {
  id: string;
  name: string;
  type: string;
  isTemporary: boolean;
  value: number;
  color: string;
}

interface GraphLink {
  source: string;
  target: string;
  type: string;
  isTemporary: boolean;
}

interface FileAnalysisWorkspaceProps {
  className?: string;
}

const FileAnalysisWorkspace: React.FC<FileAnalysisWorkspaceProps> = ({ className = '' }) => {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<'content' | 'entities' | 'graph' | 'chat'>('content');
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<any[]>([]);

  const handleFileUpload = useCallback(async (file: File) => {
    setSelectedFile(file);
    setIsAnalyzing(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('http://localhost:8000/api/v1/enhanced-chat/upload-and-analyze', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`分析失败: ${response.statusText}`);
      }
      
      const result = await response.json();
      setAnalysisResult(result);
      setActiveTab('content');
      
    } catch (error) {
      console.error('文件分析失败:', error);
      alert('文件分析失败，请重试');
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleChatSubmit = async () => {
    if (!chatMessage.trim() || !analysisResult) return;
    
    try {
      const response = await fetch('http://localhost:8000/api/v1/enhanced-chat/chat-with-context', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: chatMessage,
          file_ids: [analysisResult.file_id],
          use_graph_context: true
        }),
      });
      
      if (!response.ok) {
        throw new Error(`聊天失败: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      setChatHistory(prev => [
        ...prev,
        { type: 'user', content: chatMessage },
        { type: 'assistant', content: result.message, sources: result.sources }
      ]);
      
      setChatMessage('');
      
    } catch (error) {
      console.error('聊天失败:', error);
    }
  };

  const renderContent = () => {
    if (!analysisResult) return null;

    switch (activeTab) {
      case 'content':
        return (
          <div className="p-4 space-y-4">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <h3 className="font-medium mb-2">文档内容预览</h3>
              <div className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
                {analysisResult.content_preview}
              </div>
              <div className="mt-2 text-xs text-gray-500">
                总长度: {analysisResult.content_length} 字符
              </div>
            </div>
          </div>
        );
        
      case 'entities':
        return (
          <div className="p-4 space-y-4">
            <h3 className="font-medium">提取的实体 ({analysisResult.entities.length})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {analysisResult.entities.map((entity) => (
                <div key={entity.id} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{entity.text}</span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      entity.label === 'PERSON' ? 'bg-green-100 text-green-800' :
                      entity.label === 'ORG' ? 'bg-blue-100 text-blue-800' :
                      entity.label === 'GPE' ? 'bg-orange-100 text-orange-800' :
                      entity.label === 'PRODUCT' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {entity.label}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    置信度: {(entity.confidence * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
        
      case 'graph':
        return (
          <div className="p-4">
            <h3 className="font-medium mb-4">知识图谱</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 h-96 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Network className="w-12 h-12 mx-auto mb-2" />
                <p>图谱可视化组件</p>
                <p className="text-sm">节点: {analysisResult.graph_data?.nodes?.length || 0}</p>
                <p className="text-sm">边: {analysisResult.graph_data?.links?.length || 0}</p>
              </div>
            </div>
          </div>
        );
        
      case 'chat':
        return (
          <div className="p-4 flex flex-col h-96">
            <h3 className="font-medium mb-4">基于文档的问答</h3>
            <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-lg p-4 overflow-y-auto mb-4">
              {chatHistory.length === 0 ? (
                <div className="text-center text-gray-500">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2" />
                  <p>开始与文档对话</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {chatHistory.map((msg, index) => (
                    <div key={index} className={`${
                      msg.type === 'user' ? 'text-right' : 'text-left'
                    }`}>
                      <div className={`inline-block p-3 rounded-lg max-w-xs ${
                        msg.type === 'user' 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-white dark:bg-gray-700 border'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
                placeholder="询问关于文档的问题..."
                className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleChatSubmit}
                disabled={!chatMessage.trim()}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                发送
              </button>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-lg shadow-lg ${className}`}>
      {/* 文件上传区域 */}
      {!analysisResult && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center"
        >
          <AnimatePresence>
            {isAnalyzing ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <RefreshCw className="w-12 h-12 mx-auto animate-spin text-blue-500" />
                <p className="text-lg font-medium">正在分析文件...</p>
                <p className="text-sm text-gray-500">提取实体、关系并生成知识图谱</p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <Upload className="w-12 h-12 mx-auto text-gray-400" />
                <div>
                  <p className="text-lg font-medium">拖拽文件到此处或点击上传</p>
                  <p className="text-sm text-gray-500">支持 PDF、Word、文本文件</p>
                </div>
                <input
                  type="file"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                  accept=".pdf,.doc,.docx,.txt"
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="inline-block px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer"
                >
                  选择文件
                </label>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* 分析结果展示 */}
      {analysisResult && (
        <div className="space-y-4">
          {/* 文件信息头部 */}
          <div className="border-b border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText className="w-6 h-6 text-blue-500" />
                <div>
                  <h2 className="font-medium">{analysisResult.filename}</h2>
                  <p className="text-sm text-gray-500">
                    {analysisResult.entities.length} 个实体 • {analysisResult.relations?.length || 0} 个关系
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setAnalysisResult(null);
                  setSelectedFile(null);
                  setChatHistory([]);
                }}
                className="p-2 text-gray-400 hover:text-red-500"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 标签页 */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex space-x-8 px-4">
              {[
                { id: 'content', label: '内容', icon: FileText },
                { id: 'entities', label: '实体', icon: Brain },
                { id: 'graph', label: '图谱', icon: Network },
                { id: 'chat', label: '问答', icon: MessageSquare }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={`flex items-center space-x-2 py-3 border-b-2 transition-colors ${
                    activeTab === id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* 内容区域 */}
          <div className="min-h-96">
            {renderContent()}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileAnalysisWorkspace;
