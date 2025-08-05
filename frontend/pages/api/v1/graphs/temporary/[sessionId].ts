import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { sessionId } = req.query;

  if (!sessionId || typeof sessionId !== 'string') {
    return res.status(400).json({ message: 'Session ID is required' });
  }

  try {
    // 代理请求到后端
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/v1/graphs/temporary/${sessionId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error:', errorText);
      
      // 返回空的图谱数据而不是错误
      return res.status(200).json({
        nodes: [],
        edges: [],
        message: '暂无临时图谱数据'
      });
    }

    const data = await response.json();
    res.status(200).json(data);
    
  } catch (error) {
    console.error('获取临时图谱失败:', error);
    
    // 返回空的图谱数据
    res.status(200).json({
      nodes: [],
      edges: [],
      message: '获取临时图谱数据失败'
    });
  }
}
