'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MessageSquare,
  Network,
  FolderOpen,
  Settings,
  Search,
  Plus,
  ChevronDown,
  ChevronRight,
  FileText,
  Clock,
  Database,
  Brain,
  Sparkles
} from 'lucide-react';

interface SimpleSidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
}

const SimpleSidebar: React.FC<SimpleSidebarProps> = ({ isCollapsed = false, onToggle }) => {
  const pathname = usePathname();
  const [expandedSections, setExpandedSections] = useState<string[]>(['documents']);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const navigationItems = [
    {
      id: 'chat',
      label: '智能问答',
      icon: MessageSquare,
      href: '/chat',
      badge: '新'
    },
    {
      id: 'graph',
      label: '知识图谱',
      icon: Network,
      href: '/graph',
      badge: null
    },
    {
      id: 'documents',
      label: '文档管理',
      icon: FolderOpen,
      href: '/documents',
      badge: null
    },
    {
      id: 'models',
      label: '模型配置',
      icon: Settings,
      href: '/models',
      badge: null
    },
    {
      id: 'search',
      label: '全局搜索',
      icon: Search,
      href: '/search',
      badge: null
    }
  ];

  const documentSections = [
    {
      id: 'core',
      label: '核心知识库',
      icon: Database,
      count: 12,
      items: ['技术文档', 'API规范', '产品手册']
    },
    {
      id: 'temporary',
      label: '临时文件',
      icon: Clock,
      count: 3,
      items: ['会话文档1', '临时分析']
    },
    {
      id: 'recent',
      label: '最近活动',
      icon: Sparkles,
      count: 5,
      items: ['今日上传', '昨日问答']
    }
  ];

  return (
    <div
      className={`
        fixed left-0 top-0 h-full bg-gray-900 border-r border-gray-800 z-50
        transition-all duration-300 ease-in-out
        ${isCollapsed ? 'w-16' : 'w-72'}
      `}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="text-white font-bold text-lg">SGA-CIP</h1>
              <p className="text-gray-400 text-xs">上下文智能平台</p>
            </div>
          )}
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <button
          className={`
            w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg
            flex items-center justify-center space-x-2 py-3 px-4
            hover:from-blue-700 hover:to-purple-700 transition-all duration-200
            shadow-lg hover:shadow-xl
            ${isCollapsed ? 'px-2' : 'px-4'}
          `}
        >
          <Plus className="w-5 h-5" />
          {!isCollapsed && <span className="font-medium">新建对话</span>}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto">
        <nav className="px-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link key={item.id} href={item.href}>
                <div
                  className={`
                    flex items-center space-x-3 px-3 py-2.5 rounded-lg cursor-pointer
                    transition-all duration-200 group relative
                    ${isActive 
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-white'}`} />
                  {!isCollapsed && (
                    <>
                      <span className="font-medium">{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                  
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Document Sections */}
        {!isCollapsed && (
          <div className="mt-8 px-4">
            <h3 className="text-gray-400 text-sm font-medium mb-4 flex items-center">
              <FolderOpen className="w-4 h-4 mr-2" />
              文档分类
            </h3>
            
            <div className="space-y-2">
              {documentSections.map((section) => {
                const Icon = section.icon;
                const isExpanded = expandedSections.includes(section.id);
                
                return (
                  <div key={section.id}>
                    <div
                      onClick={() => toggleSection(section.id)}
                      className="flex items-center space-x-3 px-3 py-2 rounded-lg cursor-pointer
                                text-gray-300 hover:bg-gray-800 hover:text-white transition-all duration-200"
                    >
                      <Icon className="w-4 h-4 text-gray-400" />
                      <span className="flex-1 text-sm">{section.label}</span>
                      <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">
                        {section.count}
                      </span>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    
                    {isExpanded && (
                      <div className="ml-6 mt-1 space-y-1">
                        {section.items.map((item, index) => (
                          <div
                            key={index}
                            className="flex items-center space-x-2 px-3 py-1.5 rounded-md
                                      text-gray-400 hover:bg-gray-800 hover:text-gray-300 
                                      cursor-pointer transition-all duration-150"
                          >
                            <FileText className="w-3 h-3" />
                            <span className="text-xs">{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section */}
      <div className="p-4 border-t border-gray-800">
        {!isCollapsed && (
          <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 rounded-lg p-3 mb-3">
            <div className="flex items-center space-x-2 mb-2">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-white text-sm font-medium">AI 助手升级</span>
            </div>
            <p className="text-gray-300 text-xs mb-3">
              解锁更强大的知识图谱分析能力
            </p>
            <button className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs py-2 rounded-md hover:from-yellow-600 hover:to-orange-600 transition-all duration-200">
              立即升级
            </button>
          </div>
        )}
        
        <button
          className={`
            w-full flex items-center space-x-3 px-3 py-2 rounded-lg
            text-gray-300 hover:bg-gray-800 hover:text-white transition-all duration-200
            ${isCollapsed ? 'justify-center' : 'justify-start'}
          `}
        >
          <Settings className="w-5 h-5" />
          {!isCollapsed && <span className="text-sm">设置</span>}
        </button>
      </div>
    </div>
  );
};

export default SimpleSidebar;