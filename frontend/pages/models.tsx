import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import ClaudeLayout from '../src/components/layout/ClaudeLayout';

interface ModelConfig {
  provider: string;
  model_name: string;
  api_key: string;
  base_url?: string;
  max_tokens?: number;
  temperature?: number;
  dimensions?: number;
}

interface AvailableModels {
  llm_models: Record<string, string[]>;
  embedding_models: Record<string, string[]>;
  llm_providers: string[];
  embedding_providers: string[];
}

interface CurrentConfigs {
  llm: ModelConfig | null;
  embedding: ModelConfig | null;
}

interface ProviderInfo {
  name: string;
  description: string;
  website: string;
  api_doc: string;
}

export default function ModelsPage() {
  const [availableModels, setAvailableModels] = useState<AvailableModels | null>(null);
  const [currentConfigs, setCurrentConfigs] = useState<CurrentConfigs | null>(null);
  const [providersInfo, setProvidersInfo] = useState<any>(null);
  
  // LLM配置表单
  const [llmProvider, setLlmProvider] = useState('');
  const [llmModel, setLlmModel] = useState('');
  const [llmApiKey, setLlmApiKey] = useState('');
  
  // Embedding配置表单
  const [embProvider, setEmbProvider] = useState('');
  const [embModel, setEmbModel] = useState('');
  const [embApiKey, setEmbApiKey] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // 加载可用模型
      const modelsResponse = await fetch('http://localhost:8000/api/v1/models/available');
      const modelsData = await modelsResponse.json();
      setAvailableModels(modelsData.data);

      // 加载当前配置
      const configResponse = await fetch('http://localhost:8000/api/v1/models/current');
      const configData = await configResponse.json();
      setCurrentConfigs(configData.data);

      // 加载提供商信息
      const providersResponse = await fetch('http://localhost:8000/api/v1/models/providers/info');
      const providersData = await providersResponse.json();
      setProvidersInfo(providersData.data);

      // 设置默认值
      if (configData.data.llm) {
        setLlmProvider(configData.data.llm.provider);
        setLlmModel(configData.data.llm.model_name);
      }
      if (configData.data.embedding) {
        setEmbProvider(configData.data.embedding.provider);
        setEmbModel(configData.data.embedding.model_name);
      }
    } catch (error) {
      console.error('加载数据失败:', error);
      setMessage('加载数据失败');
    }
  };

  const handleLlmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!llmProvider || !llmModel || !llmApiKey) {
      setMessage('请填写完整的LLM配置信息');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/models/llm/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider: llmProvider,
          model_name: llmModel,
          api_key: llmApiKey,
        }),
      });

      const result = await response.json();
      if (response.ok) {
        setMessage(`LLM配置成功: ${result.message}`);
        loadData(); // 重新加载配置
      } else {
        setMessage(`LLM配置失败: ${result.detail}`);
      }
    } catch (error) {
      setMessage('LLM配置请求失败');
    } finally {
      setLoading(false);
    }
  };

  const handleEmbeddingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!embProvider || !embModel || !embApiKey) {
      setMessage('请填写完整的Embedding配置信息');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/models/embedding/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider: embProvider,
          model_name: embModel,
          api_key: embApiKey,
        }),
      });

      const result = await response.json();
      if (response.ok) {
        setMessage(`Embedding配置成功: ${result.message}`);
        loadData(); // 重新加载配置
      } else {
        setMessage(`Embedding配置失败: ${result.detail}`);
      }
    } catch (error) {
      setMessage('Embedding配置请求失败');
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async (type: 'llm' | 'embedding') => {
    const isLlm = type === 'llm';
    const provider = isLlm ? llmProvider : embProvider;
    const model = isLlm ? llmModel : embModel;
    const apiKey = isLlm ? llmApiKey : embApiKey;

    if (!provider || !model || !apiKey) {
      setMessage(`请先填写完整的${isLlm ? 'LLM' : 'Embedding'}配置信息`);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/v1/models/test/${type}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider,
          model_name: model,
          api_key: apiKey,
        }),
      });

      const result = await response.json();
      setMessage(result.message);
    } catch (error) {
      setMessage(`${isLlm ? 'LLM' : 'Embedding'}连接测试失败`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>模型配置 - SGA-CIP</title>
      </Head>

      <ClaudeLayout>
        <div className="h-full flex flex-col bg-white">
          <div className="border-b border-gray-200 p-6">
            <h1 className="text-2xl font-semibold text-gray-900">模型配置</h1>
            <p className="text-gray-600 mt-2">配置和管理LLM和Embedding模型</p>
          </div>

          <div className="flex-1 overflow-y-auto p-6">

            {message && (
              <div className={`mb-6 p-4 rounded-lg border-l-4 ${
                message.includes('成功')
                  ? 'bg-green-50 border-green-400 text-green-700'
                  : 'bg-red-50 border-red-400 text-red-700'
              }`}>
                <div className="flex items-center">
                  <span className="text-lg mr-2">
                    {message.includes('成功') ? '✅' : '❌'}
                  </span>
                  <span className="font-medium">{message}</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* LLM配置 */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                  <span className="mr-2">🧠</span> LLM模型配置
                </h2>
            
            {currentConfigs?.llm && (
              <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border-l-4 border-blue-400 shadow-sm">
                <div className="flex items-center">
                  <span className="text-lg mr-2">🎯</span>
                  <div>
                    <p className="text-sm font-medium text-blue-800">当前配置</p>
                    <p className="text-sm text-blue-700">
                      {currentConfigs.llm.provider}/{currentConfigs.llm.model_name}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleLlmSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                  <span className="mr-2">🏢</span> 提供商
                </label>
                <select
                  value={llmProvider}
                  onChange={(e) => {
                    setLlmProvider(e.target.value);
                    setLlmModel(''); // 重置模型选择
                  }}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <option value="">选择提供商</option>
                  {availableModels?.llm_providers.map(provider => (
                    <option key={provider} value={provider}>
                      {providersInfo?.llm_providers[provider]?.name || provider}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  模型
                </label>
                <select
                  value={llmModel}
                  onChange={(e) => setLlmModel(e.target.value)}
                  disabled={!llmProvider}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                >
                  <option value="">选择模型</option>
                  {llmProvider && availableModels?.llm_models[llmProvider]?.map(model => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <input
                  type="password"
                  value={llmApiKey}
                  onChange={(e) => setLlmApiKey(e.target.value)}
                  placeholder="输入API Key"
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading ? '配置中...' : '保存LLM配置'}
                </button>
                <button
                  type="button"
                  onClick={() => testConnection('llm')}
                  disabled={loading}
                  className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400"
                >
                  测试连接
                </button>
              </div>
            </form>
          </div>

              {/* Embedding配置 */}
              <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Embedding模型配置</h2>
            
            {currentConfigs?.embedding && (
              <div className="mb-4 p-3 bg-green-50 rounded-md">
                <p className="text-sm text-green-700">
                  当前: {currentConfigs.embedding.provider}/{currentConfigs.embedding.model_name}
                </p>
              </div>
            )}

            <form onSubmit={handleEmbeddingSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  提供商
                </label>
                <select
                  value={embProvider}
                  onChange={(e) => {
                    setEmbProvider(e.target.value);
                    setEmbModel(''); // 重置模型选择
                  }}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">选择提供商</option>
                  {availableModels?.embedding_providers.map(provider => (
                    <option key={provider} value={provider}>
                      {providersInfo?.embedding_providers[provider]?.name || provider}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  模型
                </label>
                <select
                  value={embModel}
                  onChange={(e) => setEmbModel(e.target.value)}
                  disabled={!embProvider}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                >
                  <option value="">选择模型</option>
                  {embProvider && availableModels?.embedding_models[embProvider]?.map(model => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <input
                  type="password"
                  value={embApiKey}
                  onChange={(e) => setEmbApiKey(e.target.value)}
                  placeholder="输入API Key"
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400"
                >
                  {loading ? '配置中...' : '保存Embedding配置'}
                </button>
                <button
                  type="button"
                  onClick={() => testConnection('embedding')}
                  disabled={loading}
                  className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                  测试连接
                </button>
              </div>
                </form>
              </div>
            </div>

            {/* 提供商信息 */}
            {providersInfo && (
              <div className="mt-6 bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">支持的模型提供商</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">LLM提供商</h4>
                    <div className="space-y-2">
                      {Object.entries(providersInfo.llm_providers).map(([key, info]: [string, any]) => (
                        <div key={key} className="p-3 bg-white border border-gray-200 rounded-md">
                          <h5 className="font-medium">{info.name}</h5>
                          <p className="text-sm text-gray-600">{info.description}</p>
                          <a
                            href={info.api_doc}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            API文档
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">Embedding提供商</h4>
                    <div className="space-y-2">
                      {Object.entries(providersInfo.embedding_providers).map(([key, info]: [string, any]) => (
                        <div key={key} className="p-3 bg-white border border-gray-200 rounded-md">
                          <h5 className="font-medium">{info.name}</h5>
                          <p className="text-sm text-gray-600">{info.description}</p>
                          <a
                            href={info.api_doc}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            API文档
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </ClaudeLayout>
    </>
  );
}
