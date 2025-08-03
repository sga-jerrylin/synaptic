import React from 'react';
import Head from 'next/head';
import ClaudeLayout from '../src/components/layout/ClaudeLayout';
import ClaudeChatInterface from '../src/components/chat/ClaudeChatInterface';

export default function ClaudePage() {
  return (
    <>
      <Head>
        <title>SGA-CIP 智能问答平台</title>
        <meta name="description" content="SGA-CIP 上下文智能平台 - Claude风格界面" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <ClaudeLayout>
        <ClaudeChatInterface />
      </ClaudeLayout>
    </>
  );
}
