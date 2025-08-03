'use client';

import React, { useState } from 'react';
import { 
  MessageSquare, 
  Plus, 
  Zap, 
  Search, 
  Calendar,
  MoreHorizontal,
  Settings,
  HelpCircle,
  User,
  ChevronRight,
  Folder,
  Eye
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';

interface ClaudeLayoutProps {
  children: React.ReactNode;
}

const ClaudeLayout: React.FC<ClaudeLayoutProps> = ({ children }) => {
  const router = useRouter();
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);

  const mainMenuItems = [
    { 
      icon: Plus, 
      label: '新对话', 
      href: '/chat/new',
      className: 'text-gray-700 hover:bg-gray-100'
    },
    { 
      icon: MessageSquare, 
      label: '智能问答', 
      href: '/chat',
      className: 'text-gray-700 hover:bg-gray-100'
    },
    { 
      icon: Zap, 
      label: '知识图谱', 
      href: '/graph',
      className: 'text-gray-700 hover:bg-gray-100'
    },
    { 
      icon: Search, 
      label: '文档搜索', 
      href: '/search',
      className: 'text-gray-700 hover:bg-gray-100'
    },
    { 
      icon: Calendar, 
      label: '文档管理', 
      href: '/documents',
      className: 'text-gray-700 hover:bg-gray-100'
    },
    { 
      icon: MoreHorizontal, 
      label: '更多', 
      href: '#',
      className: 'text-gray-700 hover:bg-gray-100'
    }
  ];

  const folders = [
    { id: 'core', name: '核心知识库', count: 156 },
    { id: 'temp', name: '临时文件', count: 23 },
    { id: 'archive', name: '归档文档', count: 89 }
  ];

  const isActive = (href: string) => {
    if (href === '/chat' && (router.pathname === '/chat' || router.pathname === '/')) {
      return true;
    }
    return router.pathname === href;
  };

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-gray-900">SGA-CIP</h1>
            <div className="flex items-center space-x-1">
              <button className="p-1 rounded hover:bg-gray-200 transition-colors">
                <HelpCircle className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Menu */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 space-y-1">
            {mainMenuItems.map((item, index) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              
              return (
                <Link
                  key={index}
                  href={item.href}
                  className={`
                    flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${active 
                      ? 'bg-gray-200 text-gray-900' 
                      : item.className
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Folders Section */}
          <div className="px-3 py-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              文档分类
            </h3>
            <div className="space-y-1">
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  onClick={() => setSelectedFolder(folder.id === selectedFolder ? null : folder.id)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <Folder className="w-4 h-4" />
                    <span>{folder.name}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs text-gray-500">{folder.count}</span>
                    <ChevronRight 
                      className={`w-3 h-3 text-gray-400 transition-transform ${
                        selectedFolder === folder.id ? 'rotate-90' : ''
                      }`} 
                    />
                  </div>
                </button>
              ))}
              
              <button className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 transition-colors">
                <Eye className="w-4 h-4" />
                <span>查看全部</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="p-3 border-t border-gray-200">
          {/* Upgrade Prompt */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-3 mb-3">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-xs font-medium text-gray-700">
                10 条消息和 20 条文档
              </span>
            </div>
            <p className="text-xs text-gray-600 mb-2">本月剩余</p>
            <button className="w-full bg-gray-900 text-white text-xs font-medium py-2 px-3 rounded-lg hover:bg-gray-800 transition-colors">
              升级
            </button>
          </div>

          {/* Settings */}
          <Link
            href="/settings"
            className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>设置</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="h-14 border-b border-gray-200 flex items-center justify-between px-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-sm font-medium text-gray-900">
              {router.pathname === '/chat' || router.pathname === '/' ? '智能问答' : ''}
            </h2>
          </div>
          
          <div className="flex items-center space-x-3">
            <button className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
              邀请
            </button>
            <button className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
              帮助
            </button>
            <button className="flex items-center space-x-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <User className="w-3 h-3 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700">Admin</span>
            </button>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
};

export default ClaudeLayout;
