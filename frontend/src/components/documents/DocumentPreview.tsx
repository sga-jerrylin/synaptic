'use client';

import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Share2, 
  Eye, 
  FileText, 
  Image, 
  Film,
  Music,
  Archive,
  ZoomIn,
  ZoomOut,
  RotateCw
} from 'lucide-react';

interface DocumentPreviewProps {
  document: {
    id: string;
    name: string;
    type: string;
    size: number;
    url?: string;
    content?: string;
    uploadDate: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({ 
  document, 
  isOpen, 
  onClose 
}) => {
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);

  if (!isOpen) return null;

  const getFileIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(lowerType)) {
      return <Image className="w-6 h-6 text-blue-600" />;
    }
    if (lowerType.includes('video') || ['mp4', 'avi', 'mov', 'wmv'].includes(lowerType)) {
      return <Film className="w-6 h-6 text-purple-600" />;
    }
    if (lowerType.includes('audio') || ['mp3', 'wav', 'flac', 'aac'].includes(lowerType)) {
      return <Music className="w-6 h-6 text-green-600" />;
    }
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(lowerType)) {
      return <Archive className="w-6 h-6 text-orange-600" />;
    }
    return <FileText className="w-6 h-6 text-gray-600" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderPreview = () => {
    const fileType = document.type.toLowerCase();
    
    // 文本文件预览
    if (['txt', 'md', 'json', 'xml', 'csv'].includes(fileType) || document.content) {
      return (
        <div className="h-full overflow-auto bg-gray-50 p-6">
          <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
            {document.content || '文档内容加载中...'}
          </pre>
        </div>
      );
    }
    
    // 图片预览
    if (fileType.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileType)) {
      return (
        <div className="h-full flex items-center justify-center bg-gray-100">
          <div 
            className="max-w-full max-h-full"
            style={{ 
              transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
              transition: 'transform 0.3s ease'
            }}
          >
            <img
              src={document.url || '/api/placeholder/600/400'}
              alt={document.name}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        </div>
      );
    }
    
    // PDF预览
    if (fileType === 'pdf') {
      return (
        <div className="h-full flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <FileText className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">PDF 文档</h3>
            <p className="text-gray-600 mb-4">PDF 预览功能正在开发中</p>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              下载查看
            </button>
          </div>
        </div>
      );
    }
    
    // 视频预览
    if (fileType.includes('video') || ['mp4', 'avi', 'mov', 'wmv'].includes(fileType)) {
      return (
        <div className="h-full flex items-center justify-center bg-black">
          <video
            controls
            className="max-w-full max-h-full"
            src={document.url}
          >
            您的浏览器不支持视频播放。
          </video>
        </div>
      );
    }
    
    // 音频预览
    if (fileType.includes('audio') || ['mp3', 'wav', 'flac', 'aac'].includes(fileType)) {
      return (
        <div className="h-full flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <Music className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-4">{document.name}</h3>
            <audio controls className="w-full max-w-md">
              <source src={document.url} type={`audio/${fileType}`} />
              您的浏览器不支持音频播放。
            </audio>
          </div>
        </div>
      );
    }
    
    // 默认预览
    return (
      <div className="h-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          {getFileIcon(document.type)}
          <h3 className="text-lg font-medium text-gray-900 mt-4 mb-2">
            {document.name}
          </h3>
          <p className="text-gray-600 mb-4">
            此文件类型暂不支持预览
          </p>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            下载文件
          </button>
        </div>
      </div>
    );
  };

  const canZoom = document.type.toLowerCase().includes('image') || 
                 ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(document.type.toLowerCase());

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full h-full max-w-6xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            {getFileIcon(document.type)}
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{document.name}</h2>
              <p className="text-sm text-gray-600">
                {formatFileSize(document.size)} • {document.uploadDate}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {canZoom && (
              <>
                <button
                  onClick={() => setZoom(Math.max(25, zoom - 25))}
                  className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                  disabled={zoom <= 25}
                >
                  <ZoomOut className="w-5 h-5" />
                </button>
                
                <span className="text-sm text-gray-600 min-w-[3rem] text-center">
                  {zoom}%
                </span>
                
                <button
                  onClick={() => setZoom(Math.min(400, zoom + 25))}
                  className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                  disabled={zoom >= 400}
                >
                  <ZoomIn className="w-5 h-5" />
                </button>
                
                <button
                  onClick={() => setRotation((rotation + 90) % 360)}
                  className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <RotateCw className="w-5 h-5" />
                </button>
              </>
            )}
            
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors">
              <Download className="w-5 h-5" />
            </button>
            
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
            
            <button
              onClick={onClose}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {renderPreview()}
        </div>
      </div>
    </div>
  );
};

export default DocumentPreview;
