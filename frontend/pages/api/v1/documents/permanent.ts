import { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // 解析表单数据
    const form = formidable({
      maxFileSize: 10 * 1024 * 1024, // 10MB
    });

    const [fields, files] = await form.parse(req);
    const file = Array.isArray(files.file) ? files.file[0] : files.file;

    if (!file) {
      return res.status(400).json({ message: '没有上传文件' });
    }

    // 读取文件内容
    const fileContent = fs.readFileSync(file.filepath);
    
    // 创建FormData发送到后端
    const formData = new FormData();
    const blob = new Blob([fileContent], { type: file.mimetype || 'application/octet-stream' });
    formData.append('file', blob, file.originalFilename || 'uploaded_file');

    // 代理请求到后端
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/v1/documents/permanent`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error:', errorText);
      return res.status(response.status).json({ 
        message: '文件上传失败',
        error: errorText 
      });
    }

    const data = await response.json();
    
    // 清理临时文件
    fs.unlinkSync(file.filepath);
    
    res.status(200).json(data);
    
  } catch (error) {
    console.error('文件上传失败:', error);
    res.status(500).json({ 
      message: '文件上传失败',
      error: error instanceof Error ? error.message : '未知错误'
    });
  }
}
