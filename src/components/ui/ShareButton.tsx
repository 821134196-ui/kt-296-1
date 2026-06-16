import React, { useState } from 'react';
import { Share2, Camera, Link, Copy, Check, Download } from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';
import { shareManager } from '../../core';

export const ShareButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);

  const handleCaptureScreenshot = async () => {
    setIsCapturing(true);
    try {
      const dataUrl = await shareManager.captureScreenshot();
      const link = document.createElement('a');
      link.download = `anatomy-screenshot-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to capture screenshot:', error);
    } finally {
      setIsCapturing(false);
    }
  };

  const handleGenerateShareLink = async () => {
    try {
      const url = await shareManager.generateShareLink();
      setShareUrl(url);
      setIsOpen(true);
    } catch (error) {
      console.error('Failed to generate share link:', error);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          icon={<Camera size={16} />}
          onClick={handleCaptureScreenshot}
          title="截图 (Ctrl+P)"
          loading={isCapturing}
        />
        <Button
          variant="ghost"
          size="sm"
          icon={<Share2 size={16} />}
          onClick={handleGenerateShareLink}
          title="分享视角 (Ctrl+S)"
        />
      </div>

      {isOpen && (
        <div className="absolute bottom-full right-0 mb-2 w-80 glass-panel rounded-xl p-4 shadow-2xl z-50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-primary-100">分享视角</h4>
            <Badge variant="accent" size="sm">已生成</Badge>
          </div>

          <div className="bg-primary-800/50 rounded-lg p-3 mb-3">
            <div className="flex items-center gap-2 mb-2">
              <Link size={14} className="text-accent-400" />
              <span className="text-xs text-primary-400">视角链接</span>
            </div>
            <p className="text-xs text-primary-300 font-mono break-all">
              {shareUrl}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="accent"
              size="sm"
              icon={copied ? <Check size={14} /> : <Copy size={14} />}
              onClick={handleCopyLink}
              fullWidth
            >
              {copied ? '已复制' : '复制链接'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Download size={14} />}
              onClick={handleCaptureScreenshot}
              fullWidth
            >
              下载截图
            </Button>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-2 right-2 p-1 rounded hover:bg-primary-700/50 text-primary-400 hover:text-primary-200 transition-colors"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
