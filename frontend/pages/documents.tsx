import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import ClaudeLayout from '../src/components/layout/ClaudeLayout';
import { 
  FileText, 
  Upload, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  Eye,
  Calendar,
  User,
  Tag,
  MoreVertical
} from 'lucide-react';

interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: Date;
  status: 'processing' | 'completed' | 'error';
  extractedEntities?: number;
  description?: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [isUploading, setIsUploading] = useState(false);

  // 获取文档列表
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/v1/documents/list');
      if (response.ok) {
        const data = await response.json();
        const formattedDocs: Document[] = data.documents.map((doc: any) => ({
          id: doc.document_id,
          name: doc.filename,
          type: getFileType(doc.filename),
          size: doc.file_size,
          uploadDate: new Date(doc.created_at),
          status: doc.status as 'processing' | 'completed' | 'error',
          extractedEntities: doc.chunk_count,
          description: `${doc.chunk_count} 个文档块`
        }));
        setDocuments(formattedDocs);
      } else {
        console.error('获取文档列表失败');
        // 如果API失败，显示示例数据
        const sampleDocs: Document[] = [
          {
            id: '1',
            name: '公司介绍.pdf',
            type: 'pdf',
            size: 2048000,
            uploadDate: new Date('2024-01-15'),
            status: 'completed',
            extractedEntities: 25,
            description: 'SGA公司的详细介绍文档'
          }
        ];
        setDocuments(sampleDocs);
      }
    } catch (error) {
      console.error('获取文档列表出错:', error);
    }
  };

  const getFileType = (filename: string): string => {
    const ext = filename.toLowerCase().split('.').pop();
    switch (ext) {
      case 'pdf': return 'pdf';
      case 'doc':
      case 'docx': return 'document';
      case 'md': return 'markdown';
      case 'txt': return 'text';
      default: return 'text';
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);

    // 真实文件上传
    for (const file of files) {
      try {
        // 添加到UI中显示正在处理
        const tempDoc: Document = {
          id: Date.now().toString() + Math.random(),
          name: file.name,
          type: getFileType(file.name),
          size: file.size,
          uploadDate: new Date(),
          status: 'processing',
          description: '正在上传和处理中...'
        };
        setDocuments(prev => [tempDoc, ...prev]);

        // 上传到后端
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/v1/documents/permanent', {
          method: 'POST',
          body: formData
        });

        if (response.ok) {
          const result = await response.json();
          // 更新文档状态
          setDocuments(prev =>
            prev.map(doc =>
              doc.id === tempDoc.id
                ? {
                    ...doc,
                    status: 'completed',
                    extractedEntities: result.processing_stats?.estimated_chunks || 0,
                    description: result.message
                  }
                : doc
            )
          );
        } else {
          // 上传失败
          setDocuments(prev =>
            prev.map(doc =>
              doc.id === tempDoc.id
                ? { ...doc, status: 'error', description: '上传失败' }
                : doc
            )
          );
        }
      } catch (error) {
        console.error('文件上传出错:', error);
      }
    }

    setIsUploading(false);
    // 重新获取文档列表
    setTimeout(() => fetchDocuments(), 2000);
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = filterType === 'all' || doc.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'processing': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return '已完成';
      case 'processing': return '处理中';
      case 'error': return '错误';
      default: return '未知';
    }
  };

  return (
    <>
      <Head>
        <title>文档管理 - SGA-CIP</title>
        <meta name="description" content="SGA-CIP 文档管理系统" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <ClaudeLayout>
        <div className="h-full flex flex-col bg-white">
          {/* 页面头部 */}
          <div className="border-b border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">文档管理</h1>
                <p className="text-gray-600 mt-2">管理和查看已上传的文档</p>
              </div>
              <div className="flex items-center space-x-4">
                <input
                  type="file"
                  id="file-upload"
                  multiple
                  accept=".txt,.md,.doc,.docx,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <label
                  htmlFor="file-upload"
                  className={`flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer ${
                    isUploading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>{isUploading ? '上传中...' : '上传文档'}</span>
                </label>
              </div>
            </div>
          </div>

          {/* 搜索和过滤 */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索文档..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">全部类型</option>
                <option value="pdf">PDF</option>
                <option value="document">Word文档</option>
                <option value="markdown">Markdown</option>
                <option value="text">文本文件</option>
              </select>
            </div>
          </div>

          {/* 文档列表 */}
          <div className="flex-1 overflow-y-auto p-6">
            {filteredDocuments.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">暂无文档</h3>
                <p className="text-gray-500">上传您的第一个文档开始使用</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <FileText className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{doc.name}</h3>
                          <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                            <span>{formatFileSize(doc.size)}</span>
                            <span>•</span>
                            <span>{doc.uploadDate.toLocaleDateString()}</span>
                            {doc.extractedEntities && (
                              <>
                                <span>•</span>
                                <span>{doc.extractedEntities} 个实体</span>
                              </>
                            )}
                          </div>
                          {doc.description && (
                            <p className="text-sm text-gray-600 mt-1">{doc.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(doc.status)}`}>
                          {getStatusText(doc.status)}
                        </span>
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 统计信息 */}
          <div className="border-t border-gray-200 p-6">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>共 {documents.length} 个文档</span>
              <span>
                已处理: {documents.filter(d => d.status === 'completed').length} | 
                处理中: {documents.filter(d => d.status === 'processing').length}
              </span>
            </div>
          </div>
        </div>
      </ClaudeLayout>
    </>
  );
}
