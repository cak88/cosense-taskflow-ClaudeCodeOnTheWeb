import type { Task, IScrapboxParser, TaskMetadata } from '../types';
import { parse as parseDate, format as formatDate } from 'date-fns';

export class ScrapboxParser implements IScrapboxParser {
  /**
   * Scrapbox形式のテキストをTaskオブジェクトにパース
   */
  parse(scrapboxText: string): Omit<Task, 'id' | 'createdAt' | 'updatedAt'> {
    const lines = scrapboxText.trim().split('\n');

    if (lines.length === 0) {
      throw new Error('Empty Scrapbox text');
    }

    // 1行目がタイトル
    const title = lines[0].trim();

    // メタデータの初期化
    const metadata: TaskMetadata = {
      customFields: {}
    };
    const icons: string[] = [];
    let from: string | undefined;
    let note: string | undefined;

    // 2行目以降を解析
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();

      // 空行はスキップ
      if (!line) continue;

      // from [page] のパース
      const fromMatch = line.match(/^from\s+\[([^\]]+)\]/);
      if (fromMatch) {
        from = fromMatch[1];
        continue;
      }

      // アイコンのパース: [name.icon]
      const iconMatches = line.matchAll(/\[([^.\]]+)\.icon\]/g);
      for (const match of iconMatches) {
        icons.push(match[1]);
      }

      // Status のパース: [Status_xxx]
      const statusMatch = line.match(/\[Status_([^\]]+)\]/);
      if (statusMatch) {
        metadata.status = statusMatch[1];
      }

      // Stage のパース: [Stage_xxx]
      const stageMatch = line.match(/\[Stage_([^\]]+)\]/);
      if (stageMatch) {
        metadata.stage = stageMatch[1];
      }

      // Assigned to のパース: [Assigned to xxx]
      const assignedMatch = line.match(/\[Assigned to\s+([^\]]+)\]/);
      if (assignedMatch) {
        metadata.assignedTo = assignedMatch[1];
      }

      // Start Date のパース: Start Date [YYYY-MM-DD]
      const startDateMatch = line.match(/Start Date\s+\[(\d{4}-\d{2}-\d{2})\]/);
      if (startDateMatch) {
        metadata.startDate = this.parseDate(startDateMatch[1]);
      }

      // Due Date のパース: Due Date [YYYY-MM-DD]
      const dueDateMatch = line.match(/Due Date\s+\[(\d{4}-\d{2}-\d{2})\]/);
      if (dueDateMatch) {
        metadata.dueDate = this.parseDate(dueDateMatch[1]);
      }

      // カテゴリのパース: [stem.icon][xxx] のような形式
      // アイコンの後に続くリンクをカテゴリとして扱う
      const categoryMatch = line.match(/\[stem\.icon\]\[([^\]]+)\]/);
      if (categoryMatch) {
        metadata.category = categoryMatch[1];
      }

      // その他のカスタムフィールド
      // これは実装を簡略化するため、今は省略
    }

    // ノートの抽出（メタデータ以降の行をノートとして扱う）
    // メタデータ行を判定して、それ以降をノートとする
    const metadataLineCount = this.countMetadataLines(lines);
    if (metadataLineCount < lines.length - 1) {
      note = lines.slice(metadataLineCount + 1).join('\n').trim();
    }

    return {
      title,
      from,
      icons,
      metadata,
      note,
    };
  }

  /**
   * 複数のScrapbox形式テキストを一括パース
   */
  parseBulk(scrapboxTexts: string[]): Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[] {
    return scrapboxTexts.map(text => this.parse(text));
  }

  /**
   * TaskをScrapbox形式のテキストにフォーマット
   */
  format(task: Task): string {
    const lines: string[] = [];

    // タイトル
    lines.push(task.title);

    // from
    if (task.from) {
      lines.push(`from [${task.from}]`);
    }

    // アイコン + 日付（もしあれば）
    let iconLine = '';
    if (task.icons.length > 0) {
      iconLine = task.icons.map(icon => `[${icon}.icon]`).join(' ');
    }
    lines.push(iconLine);

    // カテゴリと担当者
    let categoryLine = '';
    if (task.metadata.category) {
      categoryLine += `[stem.icon][${task.metadata.category}]`;
    }
    if (task.metadata.assignedTo) {
      categoryLine += ` [Assigned to ${task.metadata.assignedTo}]`;
    }
    if (categoryLine) {
      lines.push(categoryLine);
    }

    // ステータス
    if (task.metadata.status) {
      lines.push(`[Status_${task.metadata.status}]`);
    }

    // ステージ
    if (task.metadata.stage) {
      lines.push(`[Stage_${task.metadata.stage}]`);
    }

    // 開始日と期限
    let dateLine = '';
    if (task.metadata.startDate) {
      dateLine += `Start Date [${this.formatDate(task.metadata.startDate)}]`;
    }
    if (task.metadata.dueDate) {
      if (dateLine) dateLine += ' ';
      dateLine += `Due Date [${this.formatDate(task.metadata.dueDate)}]`;
    }
    if (dateLine) {
      lines.push(dateLine);
    }

    // ノート
    if (task.note) {
      lines.push('');
      lines.push(task.note);
    }

    return lines.join('\n');
  }

  /**
   * 複数のTaskを一括フォーマット
   */
  formatBulk(tasks: Task[]): string {
    return tasks.map(task => this.format(task)).join('\n\n---\n\n');
  }

  /**
   * YYYY-MM-DD形式の文字列をDateオブジェクトに変換
   */
  private parseDate(dateStr: string): Date {
    try {
      return parseDate(dateStr, 'yyyy-MM-dd', new Date());
    } catch {
      // パースに失敗した場合は現在日時を返す
      return new Date();
    }
  }

  /**
   * DateオブジェクトをYYYY-MM-DD形式に変換
   */
  private formatDate(date: Date): string {
    return formatDate(date, 'yyyy-MM-dd');
  }

  /**
   * メタデータ行の数をカウント
   * タイトルとメタデータ行を数える
   */
  private countMetadataLines(lines: string[]): number {
    let count = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // 空行が続いたらメタデータの終わりとみなす
      if (!line && i > 0) {
        return count;
      }

      // メタデータっぽい行をカウント
      if (
        line.match(/^from\s+\[/) ||
        line.match(/\[.*\.icon\]/) ||
        line.match(/\[Status_/) ||
        line.match(/\[Stage_/) ||
        line.match(/\[Assigned to/) ||
        line.match(/Start Date/) ||
        line.match(/Due Date/)
      ) {
        count = i;
      }
    }

    return count;
  }
}

// シングルトンインスタンスをエクスポート
export const scrapboxParser = new ScrapboxParser();
