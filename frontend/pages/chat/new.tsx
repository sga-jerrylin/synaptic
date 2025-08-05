import React from 'react';
import Head from 'next/head';
import ClaudeLayout from '../../src/components/layout/ClaudeLayout';
import EnhancedChatInterface from '../../src/components/chat/EnhancedChatInterface';

export default function NewChatPage() {
  return (
    <>
      <Head>
        <title>新对话 - SGA-CIP</title>
        <meta name="description" content="开始新的智能对话" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <ClaudeLayout>
        <EnhancedChatInterface />
      </ClaudeLayout>
    </>
  );
}
