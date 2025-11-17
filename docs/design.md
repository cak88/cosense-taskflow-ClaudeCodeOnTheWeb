# Design Document

## Architecture Overview

### アーキテクチャパターン
クリーンアーキテクチャを採用し、レイヤーを分離することで将来的なデータソースの変更（IndexedDB → Supabase等）に対応しやすくする。

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (React Components, Hooks, UI State)    │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│         Application Layer               │
│    (Business Logic, Use Cases)          │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│         Data Access Layer               │
│  (Repository Pattern, Storage Service)  │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│         Infrastructure Layer            │
│      (IndexedDB, LocalStorage)          │
└─────────────────────────────────────────┘
```

## System Components

### 1. Presentation Layer
- **TaskListView**: タスク一覧表示
- **TaskFilterPanel**: フィルタリングUI
- **TaskEditDialog**: タスク編集モーダル
- **TaskCreateDialog**: タスク新規作成モーダル
- **SettingsView**: 設定画面（メタデータカテゴリ管理）
- **ImportExportView**: インポート/エクスポート画面

### 2. Application Layer
- **TaskService**: タスク管理のビジネスロジック
- **MetadataService**: メタデータカテゴリ管理
- **ScrapboxParser**: Scrapbox形式のパース・生成
- **FilterService**: タスクの絞り込みロジック

### 3. Data Access Layer
- **TaskRepository**: タスクデータのCRUD操作インターフェース
- **MetadataRepository**: メタデータ設定のCRUD操作
- **StorageService**: 抽象化されたストレージインターフェース

### 4. Infrastructure Layer
- **IndexedDBAdapter**: IndexedDBの実装
- **LocalStorageAdapter**: LocalStorageの実装（設定用）

## Data Models

### Task
```typescript
interface Task {
  id: string;                    // UUID
  title: string;                 // タスクタイトル
  from?: string;                 // 切り出し元ページ
  icons: string[];               // アイコンリスト (例: ["leaves", "stem"])
  metadata: TaskMetadata;        // メタデータ
  note?: string;                 // ノート（Scrapboxページの本文）
  createdAt: Date;
  updatedAt: Date;
}

interface TaskMetadata {
  status?: string;               // Status_* (例: "completed", "pending")
  stage?: string;                // Stage_* (例: "active", "archived")
  category?: string;             // カテゴリ (例: "生活管理")
  assignedTo?: string;           // 担当者
  startDate?: Date;              // 開始日
  dueDate?: Date;                // 期限
  customFields: Record<string, string | string[]>; // カスタムフィールド
}
```

### MetadataCategory
```typescript
interface MetadataCategory {
  id: string;                    // カテゴリID
  name: string;                  // カテゴリ名 (例: "status", "stage")
  displayName: string;           // 表示名 (例: "ステータス", "ステージ")
  type: 'single' | 'multiple' | 'date' | 'text';  // 選択タイプ
  options: MetadataOption[];     // 選択肢
  required: boolean;             // 必須フィールドか
  order: number;                 // 表示順
}

interface MetadataOption {
  value: string;                 // 値
  label: string;                 // 表示ラベル
  color?: string;                // 色（UI表示用）
}
```

### FilterCondition
```typescript
interface FilterCondition {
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
```

### ScrapboxFormat
Scrapboxからインポート/エクスポートする際の中間形式
```typescript
interface ScrapboxTaskData {
  title: string;
  lines: string[];               // ページの全行
  parsedMetadata: TaskMetadata;  // パース済みメタデータ
}
```

## API Design

### TaskRepository Interface
```typescript
interface ITaskRepository {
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
```

### MetadataRepository Interface
```typescript
interface IMetadataRepository {
  getCategories(): Promise<MetadataCategory[]>;
  getCategory(id: string): Promise<MetadataCategory | null>;
  createCategory(category: Omit<MetadataCategory, 'id'>): Promise<MetadataCategory>;
  updateCategory(id: string, category: Partial<MetadataCategory>): Promise<MetadataCategory>;
  deleteCategory(id: string): Promise<void>;
  resetToDefaults(): Promise<void>;
}
```

### ScrapboxParser Interface
```typescript
interface IScrapboxParser {
  // Scrapbox形式 → Task
  parse(scrapboxText: string): Task;
  parseBulk(scrapboxTexts: string[]): Task[];

  // Task → Scrapbox形式
  format(task: Task): string;
  formatBulk(tasks: Task[]): string;
}
```

## Technology Stack

### Frontend Framework
- **React 18** + **TypeScript**
- **Vite**: ビルドツール（高速、モダン）

### UI Library
- **Tailwind CSS**: スタイリング
- **shadcn/ui**: UIコンポーネント（カレンダー、ドロップダウン、モーダルなど）
- **Radix UI**: アクセシブルなプリミティブコンポーネント

### State Management
- **Zustand**: 軽量なグローバルステート管理
- **React Query (TanStack Query)**: 非同期データ管理、キャッシング

### Data Storage
- **Dexie.js**: IndexedDBラッパー（型安全、使いやすいAPI）
- **LocalStorage**: 設定情報の保存

### Utilities
- **date-fns**: 日付操作
- **uuid**: UUID生成
- **zod**: バリデーション、スキーマ定義

### Development Tools
- **ESLint** + **Prettier**: コード品質
- **Vitest**: ユニットテスト
- **TypeScript**: 型安全性

## Design Decisions

### DD1: なぜIndexedDBを選んだか
- **容量**: LocalStorageは5-10MB制限、IndexedDBは数百MB以上
- **パフォーマンス**: 非同期API、大量データに対応
- **クエリ**: インデックスによる高速検索
- **将来性**: 拡張しやすい

### DD2: なぜDexie.jsを使うか
- **型安全**: TypeScriptとの統合が優れている
- **シンプルなAPI**: 生のIndexedDB APIより使いやすい
- **トランザクション管理**: 自動的に処理
- **マイグレーション**: スキーマ変更に対応

### DD3: Repository Patternの採用
- **抽象化**: データソースの実装詳細を隠蔽
- **テスタビリティ**: モックに差し替えやすい
- **移行容易性**: IndexedDB → Supabaseへの移行が容易
```typescript
// 将来的な移行例
// const taskRepo = new IndexedDBTaskRepository();
const taskRepo = new SupabaseTaskRepository();
```

### DD4: メタデータカテゴリの動的管理
- 設定として保存（LocalStorage or IndexedDB）
- デフォルト設定を提供（初回起動時）
- ユーザーがカスタマイズ可能

デフォルトカテゴリ：
```typescript
const DEFAULT_CATEGORIES: MetadataCategory[] = [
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
```

### DD5: Scrapbox形式のパース戦略
正規表現とパターンマッチングで各行を解析：
- `from [page]` → from フィールド
- `[icon.icon]` → icons配列
- `[Status_*]` → status
- `[Stage_*]` → stage
- `Start Date [YYYY-MM-DD]` → startDate
- `Due Date [YYYY-MM-DD]` → dueDate
- その他 `[text]` → カスタムフィールドまたはカテゴリ

### DD6: エクスポート形式
Scrapboxページ形式でテキスト生成：
```
{タイトル}
from [{from}]
{icons.map(i => `[${i}.icon]`).join(' ')}
[stem.icon][{category}] [Assigned to {assignedTo}]
[Status_{status}]
[Stage_{stage}]
Start Date [{startDate}] Due Date [{dueDate}]
```

コピー&ペーストでScrapboxに貼り付け可能
