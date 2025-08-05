import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { message, session_id } = req.body;

  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  try {
    // 设置SSE响应头
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    });

    // 代理请求到后端
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/v1/qa/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: message,
        session_id: session_id || null,
        search_limit: 10,
        include_metadata: true
      }),
    });

    if (!response.ok) {
      console.error('Backend error:', response.status, response.statusText);
      res.write(`data: ${JSON.stringify({
        type: 'error',
        content: '后端服务暂时不可用'
      })}\n\n`);
      res.end();
      return;
    }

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
        content: result.error || '处理请求时出现错误'
      })}\n\n`);
    }

    res.end();
    
  } catch (error) {
    console.error('Enhanced chat stream error:', error);
    res.write(`data: ${JSON.stringify({
      type: 'error',
      content: '处理请求时发生错误'
    })}\n\n`);
    res.end();
  }
}
