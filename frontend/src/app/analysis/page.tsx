'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Brain, 
  FileText, 
  Network, 
  MessageSquare,
  Zap,
  Upload,
  Eye,
  GitBranch
} from 'lucide-react';
import FileAnalysisWorkspace from '@/components/analysis/FileAnalysisWorkspace';

const AnalysisPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* 页面头部 */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                智能文档分析
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                上传文档，实时提取实体关系，生成知识图谱，智能问答
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 rounded-full text-sm">
                <Zap className="w-4 h-4" />
                <span>实时分析</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 功能特性展示 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            {
              icon: Upload,
              title: '文件上传',
              description: '支持PDF、Word、文本等多种格式',
              color: 'blue'
            },
            {
              icon: Brain,
              title: '实体提取',
              description: '自动识别人名、机构、地点等实体',
              color: 'green'
            },
            {
              icon: Network,
              title: '关系抽取',
              description: '分析实体间的关系并生成图谱',
              color: 'purple'
            },
            {
              icon: MessageSquare,
              title: '智能问答',
              description: '基于文档内容的上下文问答',
              color: 'orange'
            }
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700"
            >
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
                feature.color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/20' :
                feature.color === 'green' ? 'bg-green-100 dark:bg-green-900/20' :
                feature.color === 'purple' ? 'bg-purple-100 dark:bg-purple-900/20' :
                'bg-orange-100 dark:bg-orange-900/20'
              }`}>
                <feature.icon className={`w-6 h-6 ${
                  feature.color === 'blue' ? 'text-blue-600 dark:text-blue-400' :
                  feature.color === 'green' ? 'text-green-600 dark:text-green-400' :
                  feature.color === 'purple' ? 'text-purple-600 dark:text-purple-400' :
                  'text-orange-600 dark:text-orange-400'
                }`} />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* 主要工作区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <FileAnalysisWorkspace className="w-full" />
        </motion.div>

        {/* 使用说明 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Eye className="w-5 h-5 mr-2" />
            使用说明
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">支持的文件格式</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                <li>• PDF 文档 (.pdf)</li>
                <li>• Word 文档 (.doc, .docx)</li>
                <li>• 纯文本文件 (.txt)</li>
                <li>• 最大文件大小：10MB</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">分析功能</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                <li>• 自动提取人名、机构、地点等实体</li>
                <li>• 分析实体间的关系</li>
                <li>• 生成交互式知识图谱</li>
                <li>• 支持基于文档内容的智能问答</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* 技术特性 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/10 dark:to-purple-900/10 rounded-lg p-6 border border-blue-200 dark:border-blue-800"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <GitBranch className="w-5 h-5 mr-2" />
            技术特性
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">实时</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">文件上传即时分析</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">智能</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">AI驱动的实体识别</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">可视化</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">交互式知识图谱</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AnalysisPage;
