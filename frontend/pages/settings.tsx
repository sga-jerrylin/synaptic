import React, { useState } from 'react';
import Head from 'next/head';
import ClaudeLayout from '../src/components/layout/ClaudeLayout';
import { Settings, User, Bell, Shield, Database, Palette, Brain, Zap } from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [llmSettings, setLlmSettings] = useState({
    provider: 'deepseek',
    apiKey: 'sk-ea98b5da86954ddcaa2ff10e5bbba2b4',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat'
  });
  const [embeddingSettings, setEmbeddingSettings] = useState({
    provider: 'jina',
    apiKey: 'jina_32f6df967e964dd3826107bcdd4e7b3530CRKx6fuRHtqPkgTHn7EtYJQQ_X',
    baseUrl: 'https://api.jina.ai/v1/embeddings',
    model: 'jina-embeddings-v4'
  });

  const tabs = [
    { id: 'general', label: '常规设置', icon: Settings },
    { id: 'llm', label: '大语言模型', icon: Brain },
    { id: 'embedding', label: 'Embedding模型', icon: Zap },
    { id: 'account', label: '账户设置', icon: User },
    { id: 'notifications', label: '通知设置', icon: Bell },
    { id: 'security', label: '安全设置', icon: Shield },
    { id: 'data', label: '数据管理', icon: Database },
    { id: 'appearance', label: '外观设置', icon: Palette }
  ];

  const saveSettings = async () => {
    try {
      // 保存到localStorage作为MVP实现
      localStorage.setItem('llmSettings', JSON.stringify(llmSettings));
      localStorage.setItem('embeddingSettings', JSON.stringify(embeddingSettings));

      // 这里可以添加API调用来保存到后端
      // await fetch('/api/v1/settings', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ llm: llmSettings, embedding: embeddingSettings })
      // });

      alert('设置保存成功！');
    } catch (error) {
      console.error('保存设置失败:', error);
      alert('保存设置失败，请重试');
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">语言设置</h3>
              <select className="w-full max-w-xs p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="zh">中文</option>
                <option value="en">English</option>
              </select>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">默认搜索限制</h3>
              <input
                type="number"
                defaultValue={5}
                className="w-full max-w-xs p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-sm text-gray-600 mt-2">设置默认的搜索结果数量限制</p>
            </div>
          </div>
        );

      case 'llm':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">大语言模型设置</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">模型提供商</label>
                  <select
                    value={llmSettings.provider}
                    onChange={(e) => setLlmSettings({...llmSettings, provider: e.target.value})}
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="deepseek">DeepSeek</option>
                    <option value="openai">OpenAI</option>
                    <option value="claude">Claude</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">API Key</label>
                  <input
                    type="password"
                    value={llmSettings.apiKey}
                    onChange={(e) => setLlmSettings({...llmSettings, apiKey: e.target.value})}
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="输入API Key"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Base URL</label>
                  <input
                    type="text"
                    value={llmSettings.baseUrl}
                    onChange={(e) => setLlmSettings({...llmSettings, baseUrl: e.target.value})}
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="API基础URL"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">模型名称</label>
                  <input
                    type="text"
                    value={llmSettings.model}
                    onChange={(e) => setLlmSettings({...llmSettings, model: e.target.value})}
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="模型名称"
                  />
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">DeepSeek 配置说明</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Base URL: https://api.deepseek.com</li>
                    <li>• 模型: deepseek-chat 或 deepseek-reasoner</li>
                    <li>• 兼容 OpenAI API 格式</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      case 'embedding':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Embedding模型设置</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">模型提供商</label>
                  <select
                    value={embeddingSettings.provider}
                    onChange={(e) => setEmbeddingSettings({...embeddingSettings, provider: e.target.value})}
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="jina">Jina AI</option>
                    <option value="openai">OpenAI</option>
                    <option value="local">本地模型</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">API Key</label>
                  <input
                    type="password"
                    value={embeddingSettings.apiKey}
                    onChange={(e) => setEmbeddingSettings({...embeddingSettings, apiKey: e.target.value})}
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="输入API Key"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Base URL</label>
                  <input
                    type="text"
                    value={embeddingSettings.baseUrl}
                    onChange={(e) => setEmbeddingSettings({...embeddingSettings, baseUrl: e.target.value})}
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="API基础URL"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">模型名称</label>
                  <input
                    type="text"
                    value={embeddingSettings.model}
                    onChange={(e) => setEmbeddingSettings({...embeddingSettings, model: e.target.value})}
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="模型名称"
                  />
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-2">Jina AI 配置说明</h4>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• Base URL: https://api.jina.ai/v1/embeddings</li>
                    <li>• 模型: jina-embeddings-v4</li>
                    <li>• 支持多模态embedding（文本+图像）</li>
                    <li>• 任务类型: text-matching</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      case 'account':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">用户信息</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">用户名</label>
                  <input
                    type="text"
                    defaultValue="Admin"
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">邮箱</label>
                  <input
                    type="email"
                    defaultValue="admin@sga-cip.com"
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'notifications':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">通知偏好</h3>
              <div className="space-y-4">
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-3" />
                  <span>文档处理完成通知</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-3" />
                  <span>系统更新通知</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-3" />
                  <span>邮件通知</span>
                </label>
              </div>
            </div>
          </div>
        );
      
      case 'security':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">密码设置</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">当前密码</label>
                  <input
                    type="password"
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">新密码</label>
                  <input
                    type="password"
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">确认新密码</label>
                  <input
                    type="password"
                    className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'data':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">数据管理</h3>
              <div className="space-y-4">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  导出数据
                </button>
                <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 ml-4">
                  清除缓存
                </button>
              </div>
            </div>
          </div>
        );
      
      case 'appearance':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">主题设置</h3>
              <div className="space-y-4">
                <label className="flex items-center">
                  <input type="radio" name="theme" defaultChecked className="mr-3" />
                  <span>浅色主题</span>
                </label>
                <label className="flex items-center">
                  <input type="radio" name="theme" className="mr-3" />
                  <span>深色主题</span>
                </label>
                <label className="flex items-center">
                  <input type="radio" name="theme" className="mr-3" />
                  <span>跟随系统</span>
                </label>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <>
      <Head>
        <title>设置 - SGA-CIP</title>
        <meta name="description" content="SGA-CIP 系统设置" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <ClaudeLayout>
        <div className="h-full flex bg-white">
          {/* Settings Sidebar */}
          <div className="w-64 border-r border-gray-200 p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">设置</h2>
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Settings Content */}
          <div className="flex-1 p-6">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-semibold text-gray-900 mb-6">
                {tabs.find(tab => tab.id === activeTab)?.label}
              </h1>
              
              {renderTabContent()}
              
              <div className="mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={saveSettings}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  保存设置
                </button>
              </div>
            </div>
          </div>
        </div>
      </ClaudeLayout>
    </>
  );
}
