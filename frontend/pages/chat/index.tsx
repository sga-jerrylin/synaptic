import React, { useState } from 'react';
import Head from 'next/head';
import ClaudeLayout from '../../src/components/layout/ClaudeLayout';
import ClaudeChatInterface from '../../src/components/chat/ClaudeChatInterface';
import ChatHistory from '../../src/components/chat/ChatHistory';
import { MessageSquare, History, X } from 'lucide-react';

export default function ChatPage() {
  const [showHistory, setShowHistory] = useState(false);
  const [currentChatId, setCurrentChatId] = useState<string | undefined>();

  const handleSelectChat = (chatId: string) => {
    setCurrentChatId(chatId);
    setShowHistory(false); // 在移动端选择聊天后关闭历史面板
  };

  return (
    <>
      <Head>
        <title>智能问答 - SGA-CIP</title>
        <meta name="description" content="SGA-CIP 智能问答平台" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <ClaudeLayout>
        <div className="h-full flex bg-white">
          {/* 聊天历史侧边栏 - 桌面端 */}
          <div className={`hidden lg:block w-80 border-r border-gray-200 ${showHistory ? 'block' : 'hidden'}`}>
            <ChatHistory 
              onSelectChat={handleSelectChat}
              currentChatId={currentChatId}
            />
          </div>

          {/* 聊天历史侧边栏 - 移动端 */}
          {showHistory && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50">
              <div className="w-80 h-full bg-white">
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">聊天历史</h2>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="h-full">
                  <ChatHistory 
                    onSelectChat={handleSelectChat}
                    currentChatId={currentChatId}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 主聊天区域 */}
          <div className="flex-1 flex flex-col">
            {/* 顶部工具栏 */}
            <div className="lg:hidden flex items-center justify-between p-4 border-b border-gray-200">
              <button
                onClick={() => setShowHistory(true)}
                className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <History className="w-5 h-5" />
                <span>聊天历史</span>
              </button>
              
              <h1 className="text-lg font-semibold text-gray-900">智能问答</h1>
              
              <div className="w-20"></div> {/* 占位符保持居中 */}
            </div>

            {/* 聊天界面 */}
            <div className="flex-1">
              <ClaudeChatInterface chatId={currentChatId} />
            </div>
          </div>
        </div>
      </ClaudeLayout>
    </>
  );
}
