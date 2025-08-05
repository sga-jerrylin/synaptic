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
      body: JSON.stringify(req.body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error:', errorText);
      
      // 如果是API密钥问题，返回友好的错误信息
      if (response.status === 500 && errorText.includes('invalid_api_key')) {
        return res.status(200).json({
          answer: '🤖 您好！我是SGA-CIP智能助手。\n\n目前系统正在配置中，暂时无法连接到AI服务。\n\n不过我可以为您提供以下帮助：\n• 文档管理和搜索\n• 知识图谱浏览\n• 系统功能介绍\n\n请问有什么我可以帮助您的吗？',
          status: 'fallback'
        });
      }
      
      throw new Error(`Backend responded with status: ${response.status}`);
    }

    const data = await response.json();
    res.status(200).json(data);
    
  } catch (error) {
    console.error('API proxy error:', error);
    
    // 返回友好的降级响应
    const question = req.body?.query || req.body?.question || '';
    let fallbackAnswer = '🤖 您好！我是SGA-CIP智能助手。\n\n';

    // 根据问题类型提供不同的回答
    if (/^(你好|hi|hello|嗨|您好)$/i.test(question.trim())) {
      fallbackAnswer += '很高兴为您服务！我可以帮助您：\n\n• 📚 管理和搜索文档\n• 🔍 浏览知识图谱\n• 💡 回答相关问题\n• ⚙️ 了解系统功能\n\n请告诉我您需要什么帮助？';
    } else if (question.includes('文档') || question.includes('上传')) {
      fallbackAnswer += '关于文档功能：\n\n• 支持多种格式文档上传\n• 自动提取文档内容\n• 构建知识图谱\n• 智能问答检索\n\n您可以通过左侧菜单访问"文档管理"功能。';
    } else if (question.includes('图谱') || question.includes('关系')) {
      fallbackAnswer += '关于知识图谱：\n\n• 可视化实体关系\n• 动态图谱展示\n• 智能关联分析\n• 多维度检索\n\n您可以通过左侧菜单访问"知识图谱"功能。';
    } else {
      fallbackAnswer += '目前系统正在配置中，AI服务暂时不可用。\n\n您可以：\n• 📁 浏览文档管理功能\n• 🔗 查看知识图谱\n• 🔍 使用文档搜索\n\n感谢您的理解！';
    }
    
    res.status(200).json({
      answer: fallbackAnswer,
      status: 'fallback',
      agents_used: ['conversation', 'fallback']
    });
  }
}
