'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Brain, Network, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';

const TestAnalysisPage: React.FC = () => {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runTests = async () => {
    setIsRunning(true);
    setTestResults([]);

    const tests = [
      {
        name: '后端API连接测试',
        test: async () => {
          const response = await fetch('http://localhost:8000/api/v1/enhanced-chat/graph/realtime');
          return response.ok;
        }
      },
      {
        name: '文件上传分析接口测试',
        test: async () => {
          // 创建一个测试文件
          const testContent = '这是一个测试文档。张三是SGA公司的技术总监，负责AI平台的开发。公司位于北京市海淀区。';
          const blob = new Blob([testContent], { type: 'text/plain' });
          const file = new File([blob], 'test.txt', { type: 'text/plain' });
          
          const formData = new FormData();
          formData.append('file', file);
          
          const response = await fetch('http://localhost:8000/api/v1/enhanced-chat/upload-and-analyze', {
            method: 'POST',
            body: formData,
          });
          
          if (response.ok) {
            const result = await response.json();
            console.log('分析结果:', result);
            return result.entities && result.entities.length > 0;
          }
          return false;
        }
      },
      {
        name: '上下文聊天接口测试',
        test: async () => {
          const response = await fetch('http://localhost:8000/api/v1/enhanced-chat/chat-with-context', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message: '测试消息',
              file_ids: ['test-file-id'],
              use_graph_context: true
            }),
          });
          return response.ok;
        }
      }
    ];

    for (const test of tests) {
      try {
        const result = await test.test();
        setTestResults(prev => [...prev, { name: test.name, success: result, error: null }]);
      } catch (error) {
        setTestResults(prev => [...prev, { 
          name: test.name, 
          success: false, 
          error: error instanceof Error ? error.message : '未知错误' 
        }]);
      }
    }

    setIsRunning(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            文档分析功能测试
          </h1>

          <div className="mb-6">
            <button
              onClick={runTests}
              disabled={isRunning}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center space-x-2"
            >
              {isRunning ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>测试中...</span>
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4" />
                  <span>开始测试</span>
                </>
              )}
            </button>
          </div>

          {testResults.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">测试结果</h2>
              {testResults.map((result, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-lg border ${
                    result.success 
                      ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' 
                      : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {result.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    )}
                    <div className="flex-1">
                      <h3 className={`font-medium ${
                        result.success ? 'text-green-900 dark:text-green-100' : 'text-red-900 dark:text-red-100'
                      }`}>
                        {result.name}
                      </h3>
                      {result.error && (
                        <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                          错误: {result.error}
                        </p>
                      )}
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      result.success 
                        ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' 
                        : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                    }`}>
                      {result.success ? '通过' : '失败'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-8 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">功能说明</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
              <li>• 测试后端API连接状态</li>
              <li>• 测试文件上传和实时分析功能</li>
              <li>• 测试实体提取和关系抽取</li>
              <li>• 测试知识图谱生成</li>
              <li>• 测试上下文聊天接口</li>
            </ul>
          </div>

          <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">使用说明</h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              确保后端服务已启动（http://localhost:8000），然后点击"开始测试"按钮验证所有功能是否正常工作。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestAnalysisPage;
