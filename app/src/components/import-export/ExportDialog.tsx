import { useState, useEffect } from 'react';
import { scrapboxParser } from '../../services/ScrapboxParser';
import type { Task } from '../../types';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
}

export function ExportDialog({ isOpen, onClose, tasks }: ExportDialogProps) {
  const [exportText, setExportText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && tasks.length > 0) {
      const text = scrapboxParser.formatBulk(tasks);
      setExportText(text);
    }
  }, [isOpen, tasks]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scrapbox-tasks-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold">Scrapbox形式でエクスポート</h2>
        </div>

        <div className="px-6 py-4">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              エクスポート内容（{tasks.length}件のタスク）
            </label>
            <textarea
              className="w-full h-64 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              value={exportText}
              readOnly
            />
            <p className="mt-2 text-sm text-gray-500">
              このテキストをコピーしてScrapboxに貼り付けてください
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            閉じる
          </button>
          <div className="space-x-3">
            <button
              onClick={handleDownload}
              className="px-4 py-2 border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50"
            >
              ダウンロード
            </button>
            <button
              onClick={handleCopy}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              {copied ? 'コピーしました！' : 'クリップボードにコピー'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
