import { useState } from 'react';
import { taskRepository } from '../../repositories/TaskRepository';
import { scrapboxParser } from '../../services/ScrapboxParser';

interface ImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
}

export function ImportDialog({ isOpen, onClose, onImportSuccess }: ImportDialogProps) {
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImport = async () => {
    try {
      setImporting(true);
      setError(null);

      // テキストを各タスクに分割（空行または区切り線で分割）
      const taskTexts = importText
        .split(/\n\s*\n---\s*\n\s*\n|\n\s*\n/)
        .filter(text => text.trim());

      if (taskTexts.length === 0) {
        setError('インポートするタスクがありません');
        return;
      }

      // パースして一括作成
      const parsedTasks = scrapboxParser.parseBulk(taskTexts);
      await taskRepository.bulkCreate(parsedTasks);

      // 成功
      setImportText('');
      onImportSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '不明なエラー');
    } finally {
      setImporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold">Scrapboxからインポート</h2>
        </div>

        <div className="px-6 py-4">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Scrapbox形式のテキストを貼り付けてください
            </label>
            <textarea
              className="w-full h-64 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={`例:\nバーガーキング ワッパー無料 アプリ 2025 BD\nfrom [バースデークーポンを使う 2025]\n[leaves.icon] [2025-08-02]\n[stem.icon][生活管理] [Assigned to cak]\n[Status_completed]\n[Stage_active]\nStart Date [2025-08-01] Due Date [2025-09-30]\n\n---\n\n次のタスク...`}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />
            <p className="mt-2 text-sm text-gray-500">
              複数のタスクをインポートする場合は、空行または「---」で区切ってください
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            disabled={importing}
          >
            キャンセル
          </button>
          <button
            onClick={handleImport}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-400"
            disabled={importing || !importText.trim()}
          >
            {importing ? 'インポート中...' : 'インポート'}
          </button>
        </div>
      </div>
    </div>
  );
}
