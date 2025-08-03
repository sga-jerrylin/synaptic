import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import ClaudeLayout from '../src/components/layout/ClaudeLayout';
import { 
  Search, 
  Filter, 
  Calendar, 
  FileText, 
  Tag, 
  Clock,
  Eye,
  Download,
  Star,
  ChevronDown
} from 'lucide-react';

interface SearchResult {
  id: string;
  title: string;
  content: string;
  type: 'document' | 'conversation' | 'knowledge';
  source: string;
  date: string;
  relevance: number;
  tags: string[];
  preview: string;
}

interface SearchFilters {
  type: string;
  dateRange: string;
  source: string;
  tags: string[];
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    type: 'all',
    dateRange: 'all',
    source: 'all',
    tags: []
  });

  // Mock search results
  const mockResults: SearchResult[] = [
    {
      id: '1',
      title: 'SGA公司介绍文档',
      content: 'SGA公司是一家专注于人工智能和知识图谱技术的创新企业...',
      type: 'document',
      source: '核心知识库',
      date: '2024-01-15',
      relevance: 0.95,
      tags: ['公司介绍', 'AI技术', '知识图谱'],
      preview: 'SGA公司成立于2020年，专注于人工智能和知识图谱技术的研发与应用。公司拥有一支经验丰富的技术团队...'
    },
    {
      id: '2',
      title: '技术架构设计文档',
      content: '本文档描述了SGA-CIP平台的整体技术架构，包括前端、后端和数据库设计...',
      type: 'document',
      source: '技术文档',
      date: '2024-01-14',
      relevance: 0.88,
      tags: ['技术架构', '系统设计', 'CIP平台'],
      preview: '系统采用微服务架构，前端使用React + Next.js，后端使用FastAPI，数据库包括MongoDB和Neo4j...'
    },
    {
      id: '3',
      title: '关于知识图谱的对话',
      content: '用户询问了知识图谱的构建方法和应用场景...',
      type: 'conversation',
      source: '聊天记录',
      date: '2024-01-13',
      relevance: 0.82,
      tags: ['知识图谱', '对话记录'],
      preview: '用户: 请介绍一下知识图谱的构建方法？ AI: 知识图谱的构建主要包括实体识别、关系抽取、知识融合等步骤...'
    }
  ];

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 过滤结果
      let filteredResults = mockResults.filter(result => 
        result.title.toLowerCase().includes(query.toLowerCase()) ||
        result.content.toLowerCase().includes(query.toLowerCase()) ||
        result.preview.toLowerCase().includes(query.toLowerCase())
      );

      // 应用过滤器
      if (filters.type !== 'all') {
        filteredResults = filteredResults.filter(result => result.type === filters.type);
      }

      setResults(filteredResults);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'document':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'conversation':
        return <Clock className="w-4 h-4 text-green-600" />;
      case 'knowledge':
        return <Tag className="w-4 h-4 text-purple-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'document':
        return '文档';
      case 'conversation':
        return '对话';
      case 'knowledge':
        return '知识';
      default:
        return '未知';
    }
  };

  const highlightText = (text: string, query: string) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200">$1</mark>');
  };

  return (
    <>
      <Head>
        <title>文档搜索 - SGA-CIP</title>
        <meta name="description" content="SGA-CIP 智能文档搜索" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <ClaudeLayout>
        <div className="h-full flex flex-col bg-white">
          {/* Header */}
          <div className="border-b border-gray-200 p-6">
            <h1 className="text-2xl font-semibold text-gray-900 mb-4">智能搜索</h1>
            
            {/* Search Bar */}
            <div className="flex space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="搜索文档、对话记录或知识..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={loading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
              >
                {loading ? '搜索中...' : '搜索'}
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Filter className="w-5 h-5" />
              </button>
            </div>

            {/* Filters */}
            {showFilters && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">内容类型</label>
                    <select
                      value={filters.type}
                      onChange={(e) => setFilters({...filters, type: e.target.value})}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="all">全部类型</option>
                      <option value="document">文档</option>
                      <option value="conversation">对话</option>
                      <option value="knowledge">知识</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">时间范围</label>
                    <select
                      value={filters.dateRange}
                      onChange={(e) => setFilters({...filters, dateRange: e.target.value})}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="all">全部时间</option>
                      <option value="today">今天</option>
                      <option value="week">本周</option>
                      <option value="month">本月</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">来源</label>
                    <select
                      value={filters.source}
                      onChange={(e) => setFilters({...filters, source: e.target.value})}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="all">全部来源</option>
                      <option value="core">核心知识库</option>
                      <option value="temp">临时文件</option>
                      <option value="chat">聊天记录</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Results */}
          <div className="flex-1 overflow-y-auto p-6">
            {results.length > 0 && (
              <div className="mb-4 text-sm text-gray-600">
                找到 {results.length} 个相关结果
              </div>
            )}

            <div className="space-y-4">
              {results.map((result) => (
                <div
                  key={result.id}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {getTypeIcon(result.type)}
                      <span className="text-sm text-gray-500">{getTypeLabel(result.type)}</span>
                      <span className="text-sm text-gray-400">•</span>
                      <span className="text-sm text-gray-500">{result.source}</span>
                      <span className="text-sm text-gray-400">•</span>
                      <span className="text-sm text-gray-500">{result.date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm text-gray-600">{(result.relevance * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    <span dangerouslySetInnerHTML={{ __html: highlightText(result.title, query) }} />
                  </h3>

                  <p className="text-gray-700 mb-3 line-clamp-2">
                    <span dangerouslySetInnerHTML={{ __html: highlightText(result.preview, query) }} />
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                      {result.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {query && results.length === 0 && !loading && (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">未找到相关结果</h3>
                  <p className="text-gray-600">尝试使用不同的关键词或调整搜索过滤器</p>
                </div>
              )}

              {!query && (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">开始搜索</h3>
                  <p className="text-gray-600">输入关键词搜索文档、对话记录或知识内容</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </ClaudeLayout>
    </>
  );
}
