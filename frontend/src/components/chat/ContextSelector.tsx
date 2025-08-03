'use client';

import React from 'react';
import { 
  Database, 
  Sparkles, 
  Clock,
  Info,
  Zap,
  FileText
} from 'lucide-react';

interface ContextMode {
  id: 'core' | 'mixed' | 'temporary';
  label: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  features: string[];
  stats?: {
    documents: number;
    entities: number;
    lastUpdate: string;
  };
}

interface ContextSelectorProps {
  selectedMode: 'core' | 'mixed' | 'temporary';
  onModeChange: (mode: 'core' | 'mixed' | 'temporary') => void;
  className?: string;
}

const ContextSelector: React.FC<ContextSelectorProps> = ({
  selectedMode,
  onModeChange,
  className = ''
}) => {
  const contextModes: ContextMode[] = [
    {
      id: 'core',
      label: '核心知识库',
      description: '基于永久知识图谱的精准问答',
      icon: Database,
      color: 'blue',
      features: ['高精度答案', '结构化知识', '长期记忆'],
      stats: {
        documents: 156,
        entities: 2340,
        lastUpdate: '2小时前'
      }
    },
    {
      id: 'mixed',
      label: '混合上下文',
      description: '结合核心库和临时文件的全面分析',
      icon: Sparkles,
      color: 'purple',
      features: ['全面覆盖', '实时更新', '上下文融合'],
      stats: {
        documents: 189,
        entities: 2847,
        lastUpdate: '刚刚'
      }
    },
    {
      id: 'temporary',
      label: '临时会话',
      description: '基于当前会话的快速问答',
      icon: Clock,
      color: 'orange',
      features: ['快速响应', '会话记忆', '轻量级'],
      stats: {
        documents: 12,
        entities: 156,
        lastUpdate: '1分钟前'
      }
    }
  ];

  const getColorClasses = (color: string, isSelected: boolean) => {
    const baseClasses = {
      blue: {
        selected: 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-700 dark:text-blue-300',
        unselected: 'bg-white border-gray-200 text-gray-600 hover:bg-blue-50 hover:border-blue-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-blue-900/10'
      },
      purple: {
        selected: 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-900/20 dark:border-purple-700 dark:text-purple-300',
        unselected: 'bg-white border-gray-200 text-gray-600 hover:bg-purple-50 hover:border-purple-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-purple-900/10'
      },
      orange: {
        selected: 'bg-orange-50 border-orange-200 text-orange-700 dark:bg-orange-900/20 dark:border-orange-700 dark:text-orange-300',
        unselected: 'bg-white border-gray-200 text-gray-600 hover:bg-orange-50 hover:border-orange-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-orange-900/10'
      }
    };

    return baseClasses[color as keyof typeof baseClasses]?.[isSelected ? 'selected' : 'unselected'] || '';
  };

  return (
    <div className={`p-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 ${className}`}>
      {/* 标题 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-500" />
            上下文模式
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            选择最适合您问题的知识来源
          </p>
        </div>
        
        {/* 信息提示 */}
        <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group">
          <Info className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
        </button>
      </div>

      {/* 模式选择器 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {contextModes.map((mode) => {
          const Icon = mode.icon;
          const isSelected = selectedMode === mode.id;
          
          return (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              className={`
                p-4 rounded-xl border-2 transition-all duration-200 text-left
                transform hover:scale-105 hover:shadow-lg
                ${getColorClasses(mode.color, isSelected)}
                ${isSelected ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-800' : ''}
              `}
            >
              {/* 模式头部 */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`
                    p-2 rounded-lg
                    ${isSelected 
                      ? `bg-${mode.color}-100 dark:bg-${mode.color}-900/30` 
                      : 'bg-gray-100 dark:bg-gray-700'
                    }
                  `}>
                    <Icon className={`
                      w-5 h-5
                      ${isSelected 
                        ? `text-${mode.color}-600 dark:text-${mode.color}-400` 
                        : 'text-gray-500 dark:text-gray-400'
                      }
                    `} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{mode.label}</h3>
                    {isSelected && (
                      <div className="flex items-center gap-1 mt-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-xs text-green-600 dark:text-green-400">已激活</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 描述 */}
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
                {mode.description}
              </p>

              {/* 特性标签 */}
              <div className="flex flex-wrap gap-1 mb-3">
                {mode.features.map((feature, index) => (
                  <span
                    key={index}
                    className={`
                      px-2 py-1 text-xs rounded-full
                      ${isSelected
                        ? `bg-${mode.color}-100 text-${mode.color}-700 dark:bg-${mode.color}-900/40 dark:text-${mode.color}-300`
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                      }
                    `}
                  >
                    {feature}
                  </span>
                ))}
              </div>

              {/* 统计信息 */}
              {mode.stats && (
                <div className="pt-3 border-t border-gray-200 dark:border-gray-600">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      <span>{mode.stats.documents} 文档</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Database className="w-3 h-3" />
                      <span>{mode.stats.entities} 实体</span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    更新: {mode.stats.lastUpdate}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* 当前模式详情 */}
      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
              当前使用: {contextModes.find(m => m.id === selectedMode)?.label}
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              {selectedMode === 'core' && '将基于永久知识图谱为您提供最准确的答案，适合查询已知的结构化信息。'}
              {selectedMode === 'mixed' && '将综合使用核心知识库和临时文件，为您提供最全面的分析结果。'}
              {selectedMode === 'temporary' && '将基于当前会话上下文快速响应，适合临时性的问答需求。'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContextSelector;