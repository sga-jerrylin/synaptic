import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // 代理请求到后端
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/v1/qa/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: req.body.message || req.body.query,
        session_id: req.body.session_id || null,
        search_limit: 10,
        include_metadata: true
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error:', errorText);
      throw new Error(`Backend responded with status: ${response.status}`);
    }

    // 设置流式响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // 处理非流式响应并转换为流式格式
    const result = await response.json();

    if (result.status === 'success') {
      // 发送答案内容
      res.write(`data: ${JSON.stringify({
        type: 'content',
        content: result.answer || '抱歉，我无法处理您的请求。'
      })}\n\n`);

      // 发送完成信号
      res.write(`data: ${JSON.stringify({
        type: 'done'
      })}\n\n`);
    } else {
      res.write(`data: ${JSON.stringify({
        type: 'error',
        error: result.error || '处理请求时出现错误'
      })}\n\n`);
    }

    res.end();

  } catch (error) {
    console.error('API proxy error:', error);
    
    // 如果是连接问题，返回友好的错误信息
    const fallbackResponse = {
      type: 'error',
      error: '无法连接到后端服务，请检查服务是否正常运行'
    };
    
    res.setHeader('Content-Type', 'text/event-stream');
    res.write(`data: ${JSON.stringify(fallbackResponse)}\n\n`);
    res.end();
  }
}