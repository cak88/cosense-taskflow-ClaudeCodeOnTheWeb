# Implementation Plan

## Phases

### Phase 1: プロジェクトセットアップとコアモデル (Day 1-2)
1. プロジェクト初期化（Vite + React + TypeScript）
2. 依存パッケージのインストール
3. プロジェクト構造の構築
4. データモデル定義（TypeScript型定義）
5. IndexedDBスキーマ設計とDexie.jsセットアップ

### Phase 2: データレイヤー実装 (Day 3-4)
1. Dexie.jsデータベース初期化
2. TaskRepository実装
3. MetadataRepository実装
4. デフォルトメタデータカテゴリのシード
5. リポジトリの単体テスト

### Phase 3: Scrapboxパーサー実装 (Day 5)
1. Scrapbox形式パーサーの実装
2. Scrapbox形式フォーマッターの実装
3. パーサーの単体テスト（サンプルデータで検証）

### Phase 4: 状態管理とサービスレイヤー (Day 6)
1. Zustand ストア設定
2. TaskService実装
3. MetadataService実装
4. React Queryのセットアップ
5. カスタムフックの実装

### Phase 5: UIコンポーネント基盤 (Day 7-8)
1. Tailwind CSSセットアップ
2. shadcn/ui初期化と必要コンポーネントのインストール
3. レイアウトコンポーネント（Header, Sidebar, MainContent）
4. 共通UIコンポーネント（Button, Input, Select等）

### Phase 6: タスク一覧・フィルター機能 (Day 9-11)
1. タスク一覧テーブルコンポーネント
2. フィルターパネルコンポーネント
3. ソート機能
4. 検索機能
5. ページネーション（必要に応じて）

### Phase 7: タスク編集機能 (Day 12-13)
1. タスク編集モーダル
2. ドロップダウン選択UI
3. カレンダー日付選択UI
4. インライン編集機能
5. バリデーション

### Phase 8: タスク新規作成機能 (Day 14)
1. タスク作成モーダル
2. フォームバリデーション
3. デフォルト値設定

### Phase 9: インポート/エクスポート機能 (Day 15-16)
1. インポート画面（テキスト入力、JSON）
2. エクスポート画面（Scrapbox形式、JSON）
3. ファイル読み込み/ダウンロード機能
4. プレビュー機能

### Phase 10: 設定画面 (Day 17-18)
1. 設定画面レイアウト
2. メタデータカテゴリ管理UI
3. カテゴリ追加・編集・削除機能
4. デフォルトリセット機能

### Phase 11: 最終調整とテスト (Day 19-21)
1. 統合テスト
2. UIの微調整
3. パフォーマンス最適化
4. バグフィックス
5. ドキュメント整備

## Tasks

### Phase 1 詳細タスク
- [ ] `npm create vite@latest` でプロジェクト作成
- [ ] package.json に依存関係追加
  - react, react-dom
  - typescript, @types/react, @types/react-dom
  - tailwindcss, postcss, autoprefixer
  - dexie, dexie-react-hooks
  - zustand
  - @tanstack/react-query
  - date-fns
  - uuid, @types/uuid
  - zod
- [ ] ディレクトリ構造作成
```
src/
├── components/       # Reactコンポーネント
│   ├── layout/
│   ├── task/
│   ├── filter/
│   ├── settings/
│   └── ui/          # shadcn/ui コンポーネント
├── lib/             # ユーティリティ
├── types/           # TypeScript型定義
├── repositories/    # リポジトリ
├── services/        # ビジネスロジック
├── stores/          # Zustand ストア
├── hooks/           # カスタムフック
└── db/              # Dexie.js データベース
```
- [ ] `src/types/index.ts` にデータモデル定義
- [ ] `src/db/schema.ts` にDexie.jsスキーマ定義

### Phase 2 詳細タスク
- [ ] `src/db/database.ts` でDexieデータベースクラス作成
- [ ] `src/repositories/TaskRepository.ts` 実装
- [ ] `src/repositories/MetadataRepository.ts` 実装
- [ ] `src/db/seed.ts` でデフォルトカテゴリシード
- [ ] リポジトリのテスト（Vitest）

### Phase 3 詳細タスク
- [ ] `src/services/ScrapboxParser.ts` 実装
  - `parseTask(text: string): Task`
  - `formatTask(task: Task): string`
- [ ] 正規表現パターン定義
- [ ] エッジケースハンドリング
- [ ] テストケース作成（実際のScrapboxデータで検証）

### Phase 4 詳細タスク
- [ ] `src/stores/taskStore.ts` - タスク状態管理
- [ ] `src/stores/filterStore.ts` - フィルター状態
- [ ] `src/stores/metadataStore.ts` - メタデータ設定
- [ ] `src/services/TaskService.ts` - タスクビジネスロジック
- [ ] `src/hooks/useTasks.ts` - React Query統合

### Phase 5 詳細タスク
- [ ] `npx shadcn-ui@latest init`
- [ ] 必要なコンポーネントをインストール
  ```bash
  npx shadcn-ui@latest add button
  npx shadcn-ui@latest add input
  npx shadcn-ui@latest add select
  npx shadcn-ui@latest add dialog
  npx shadcn-ui@latest add calendar
  npx shadcn-ui@latest add table
  npx shadcn-ui@latest add dropdown-menu
  ```
- [ ] `src/components/layout/Header.tsx`
- [ ] `src/components/layout/Sidebar.tsx`
- [ ] `src/components/layout/MainContent.tsx`

### Phase 6 詳細タスク
- [ ] `src/components/task/TaskTable.tsx`
- [ ] `src/components/task/TaskTableRow.tsx`
- [ ] `src/components/filter/FilterPanel.tsx`
- [ ] `src/components/filter/FilterBar.tsx`
- [ ] ソート機能実装
- [ ] 検索バー実装

### Phase 7 詳細タスク
- [ ] `src/components/task/TaskEditDialog.tsx`
- [ ] `src/components/task/MetadataSelect.tsx` - ドロップダウン
- [ ] `src/components/task/DatePicker.tsx` - カレンダー選択
- [ ] `src/components/task/InlineEdit.tsx` - インライン編集
- [ ] Zodスキーマでバリデーション

### Phase 8 詳細タスク
- [ ] `src/components/task/TaskCreateDialog.tsx`
- [ ] フォームバリデーション
- [ ] デフォルト値設定ロジック

### Phase 9 詳細タスク
- [ ] `src/components/import-export/ImportView.tsx`
- [ ] `src/components/import-export/ExportView.tsx`
- [ ] `src/services/ImportExportService.ts`
- [ ] ファイルアップロード処理
- [ ] ファイルダウンロード処理

### Phase 10 詳細タスク
- [ ] `src/components/settings/SettingsView.tsx`
- [ ] `src/components/settings/CategoryManager.tsx`
- [ ] カテゴリCRUD機能
- [ ] デフォルトリセット確認ダイアログ

### Phase 11 詳細タスク
- [ ] E2Eテスト（必要に応じて）
- [ ] アクセシビリティチェック
- [ ] パフォーマンスプロファイリング
- [ ] README.md更新
- [ ] デプロイ準備（Vercel/Netlify）

## Timeline

| Phase | 期間 | 説明 |
|-------|------|------|
| Phase 1 | Day 1-2 | プロジェクトセットアップとコアモデル |
| Phase 2 | Day 3-4 | データレイヤー実装 |
| Phase 3 | Day 5 | Scrapboxパーサー実装 |
| Phase 4 | Day 6 | 状態管理とサービスレイヤー |
| Phase 5 | Day 7-8 | UIコンポーネント基盤 |
| Phase 6 | Day 9-11 | タスク一覧・フィルター機能 |
| Phase 7 | Day 12-13 | タスク編集機能 |
| Phase 8 | Day 14 | タスク新規作成機能 |
| Phase 9 | Day 15-16 | インポート/エクスポート機能 |
| Phase 10 | Day 17-18 | 設定画面 |
| Phase 11 | Day 19-21 | 最終調整とテスト |

**合計**: 約3週間（21日）

## Dependencies

### Phase間の依存関係
```
Phase 1 (Setup)
    ↓
Phase 2 (Data Layer) ← Phase 3 (Parser)
    ↓                      ↓
Phase 4 (Services) ←------┘
    ↓
Phase 5 (UI Foundation)
    ↓
Phase 6 (List & Filter)
    ↓
Phase 7 (Edit) → Phase 8 (Create) → Phase 9 (Import/Export)
    ↓                                       ↓
Phase 10 (Settings) ←----------------------┘
    ↓
Phase 11 (Final Testing)
```

### 技術的依存関係
- Phase 2はPhase 1のデータモデル定義に依存
- Phase 4はPhase 2のリポジトリ実装に依存
- Phase 6-10はPhase 4のサービスレイヤーに依存
- Phase 7-10はPhase 5のUI基盤に依存

### 並行作業可能なフェーズ
- Phase 3 (Parser) と Phase 2 (Data Layer) は一部並行可能
- Phase 7, 8, 9 は一部並行作業可能

## Risks and Mitigation

### R1: Scrapboxデータ形式の多様性
**リスク**: 実際のScrapboxデータが想定と異なる形式の場合、パーサーが動作しない

**対策**:
- 複数の実際のサンプルデータで検証
- エラーハンドリングを充実させる
- パーサーを柔軟に設計（設定で調整可能に）

### R2: IndexedDBブラウザ互換性
**リスク**: 一部のブラウザでIndexedDBが正常に動作しない可能性

**対策**:
- Dexie.jsの使用（互換性レイヤー提供）
- ブラウザサポート一覧を明記
- LocalStorageへのフォールバック検討

### R3: パフォーマンス問題（大量データ）
**リスク**: 1000件以上のタスクでパフォーマンスが低下

**対策**:
- 仮想スクロール（react-window）の導入検討
- フィルター・ソートの最適化
- インデックス活用
- ページネーション実装

### R4: データ移行の複雑さ
**リスク**: 将来的なSupabase移行時にデータ移行が困難

**対策**:
- Repository Patternで抽象化
- データエクスポート/インポート機能を実装
- マイグレーションスクリプト準備

### R5: UI/UX の使い勝手
**リスク**: ユーザーにとって使いにくいUIになる可能性

**対策**:
- 早期にプロトタイプを作成してフィードバック
- キーボードショートカット実装
- レスポンシブデザイン
- アクセシビリティ対応

### R6: Scrapboxへの書き戻しミス
**リスク**: エクスポートしたデータをScrapboxに貼り付けた際にフォーマットが崩れる

**対策**:
- エクスポート前にプレビュー表示
- フォーマットのバリデーション
- 実際のScrapboxでテスト
- ユーザーガイド提供

## MVP (Minimum Viable Product) 定義

最小限の機能で動作する初期バージョン（Phase 1-8）:
- タスク一覧表示
- 基本的なフィルタリング（ステータス、カテゴリ）
- タスク編集（ドロップダウン、日付選択）
- タスク新規作成
- 簡易的なインポート/エクスポート

Phase 9-10（設定画面、高度なフィルター）は拡張機能として後から追加
