// Core data models

export interface Task {
  id: string;                    // UUID
  title: string;                 // タスクタイトル
  from?: string;                 // 切り出し元ページ
  icons: string[];               // アイコンリスト (例: ["leaves", "stem"])
  metadata: TaskMetadata;        // メタデータ
  note?: string;                 // ノート（Scrapboxページの本文）
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskMetadata {
  status?: string;               // Status_* (例: "completed", "pending")
  stage?: string;                // Stage_* (例: "active", "archived")
  category?: string;             // カテゴリ (例: "生活管理")
  assignedTo?: string;           // 担当者
  startDate?: Date;              // 開始日
  dueDate?: Date;                // 期限
  customFields: Record<string, string | string[]>; // カスタムフィールド
}

export interface MetadataCategory {
  id: string;                    // カテゴリID
  name: string;                  // カテゴリ名 (例: "status", "stage")
  displayName: string;           // 表示名 (例: "ステータス", "ステージ")
  type: 'single' | 'multiple' | 'date' | 'text';  // 選択タイプ
  options: MetadataOption[];     // 選択肢
  required: boolean;             // 必須フィールドか
  order: number;                 // 表示順
}

export interface MetadataOption {
  value: string;                 // 値
  label: string;                 // 表示ラベル
  color?: string;                // 色（UI表示用）
}

export interface FilterCondition {
  id: string;
  name: string;                  // フィルター名（保存用）
  conditions: {
    status?: string[];
    stage?: string[];
    category?: string[];
    assignedTo?: string[];
    dateRange?: {
      type: 'startDate' | 'dueDate';
      from?: Date;
      to?: Date;
    };
    searchText?: string;
  };
}

// Scrapboxからインポート/エクスポートする際の中間形式
export interface ScrapboxTaskData {
  title: string;
  lines: string[];               // ページの全行
  parsedMetadata: TaskMetadata;  // パース済みメタデータ
}

// デフォルトのメタデータカテゴリ
export const DEFAULT_CATEGORIES: MetadataCategory[] = [
  {
    id: 'status',
    name: 'status',
    displayName: 'ステータス',
    type: 'single',
    options: [
      { value: 'pending', label: '未着手', color: '#gray' },
      { value: 'in_progress', label: '進行中', color: '#blue' },
      { value: 'completed', label: '完了', color: '#green' },
      { value: 'cancelled', label: 'キャンセル', color: '#red' }
    ],
    required: false,
    order: 1
  },
  {
    id: 'stage',
    name: 'stage',
    displayName: 'ステージ',
    type: 'single',
    options: [
      { value: 'active', label: 'アクティブ', color: '#green' },
      { value: 'archived', label: 'アーカイブ', color: '#gray' }
    ],
    required: false,
    order: 2
  },
  {
    id: 'category',
    name: 'category',
    displayName: 'カテゴリ',
    type: 'single',
    options: [
      { value: '生活管理', label: '生活管理' },
      { value: '仕事', label: '仕事' },
      { value: '趣味', label: '趣味' }
    ],
    required: false,
    order: 3
  },
  {
    id: 'assignedTo',
    name: 'assignedTo',
    displayName: '担当者',
    type: 'single',
    options: [
      { value: 'cak', label: 'cak' }
    ],
    required: false,
    order: 4
  },
  {
    id: 'startDate',
    name: 'startDate',
    displayName: '開始日',
    type: 'date',
    options: [],
    required: false,
    order: 5
  },
  {
    id: 'dueDate',
    name: 'dueDate',
    displayName: '期限',
    type: 'date',
    options: [],
    required: false,
    order: 6
  }
];

// Repository interfaces
export interface ITaskRepository {
  // CRUD操作
  create(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task>;
  getById(id: string): Promise<Task | null>;
  getAll(): Promise<Task[]>;
  update(id: string, task: Partial<Task>): Promise<Task>;
  delete(id: string): Promise<void>;

  // 検索・フィルタリング
  search(query: string): Promise<Task[]>;
  filter(conditions: FilterCondition['conditions']): Promise<Task[]>;

  // バルク操作
  bulkCreate(tasks: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<Task[]>;
  bulkUpdate(updates: Array<{ id: string; data: Partial<Task> }>): Promise<void>;
}

export interface IMetadataRepository {
  getCategories(): Promise<MetadataCategory[]>;
  getCategory(id: string): Promise<MetadataCategory | null>;
  createCategory(category: Omit<MetadataCategory, 'id'>): Promise<MetadataCategory>;
  updateCategory(id: string, category: Partial<MetadataCategory>): Promise<MetadataCategory>;
  deleteCategory(id: string): Promise<void>;
  resetToDefaults(): Promise<void>;
}

export interface IScrapboxParser {
  // Scrapbox形式 → Task
  parse(scrapboxText: string): Omit<Task, 'id' | 'createdAt' | 'updatedAt'>;
  parseBulk(scrapboxTexts: string[]): Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[];

  // Task → Scrapbox形式
  format(task: Task): string;
  formatBulk(tasks: Task[]): string;
}
