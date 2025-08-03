import React from 'react';
import Head from 'next/head';
import ClaudeLayout from '../src/components/layout/ClaudeLayout';
import KnowledgeGraphVisualization from '../src/components/graph/KnowledgeGraphVisualization';

const GraphPage: React.FC = () => {
  return (
    <>
      <Head>
        <title>知识图谱 - SGA-CIP</title>
        <meta name="description" content="SGA-CIP 知识图谱可视化" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <ClaudeLayout>
        <div className="h-full flex flex-col bg-white">
          <div className="border-b border-gray-200 p-6">
            <h1 className="text-2xl font-semibold text-gray-900">知识图谱</h1>
            <p className="text-gray-600 mt-2">探索和可视化知识图谱结构</p>
          </div>

          <div className="flex-1 relative">
            <KnowledgeGraphVisualization />
          </div>
        </div>
      </ClaudeLayout>
    </>
  );
};

export default GraphPage;