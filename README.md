# Scrapbox Task Manager

Scrapboxでタスク管理を行っているユーザー向けの、タスク一覧表示・絞り込み・メタデータ編集を効率的に行えるWeb UIアプリケーションです。

## 機能

### 実装済み機能 (MVP)
- ✅ タスク一覧表示（テーブル形式）
- ✅ Scrapbox形式のタスクインポート
- ✅ Scrapbox形式へのエクスポート
- ✅ IndexedDBによるローカルデータ保存
- ✅ メタデータ管理（ステータス、ステージ、カテゴリ、担当者、日付）

### 今後実装予定
- ⏳ タスク新規作成（UI上から）
- ⏳ タスク編集（ドロップダウン、カレンダー選択）
- ⏳ フィルタリング機能（ステータス、カテゴリ、日付範囲など）
- ⏳ 検索機能
- ⏳ ソート機能
- ⏳ 設定画面（メタデータカテゴリのカスタマイズ）

## 背景

Scrapbox上でのタスク管理における課題：
- **絞り込みが不便**: 処理済みと未処理が混在して見づらい
- **一覧性が悪い**: タイトルのみ表示、メタデータが見えない
- **レスポンスが悪い**: ページ遷移に数秒、編集に数十秒かかる
- **メタデータ変更時のミス**: 手動入力のためミスが発生しやすい

このアプリケーションでは、これらの問題を解決します。

## 技術スタック

- **フロントエンド**: React 18 + TypeScript
- **ビルドツール**: Vite
- **スタイリング**: Tailwind CSS
- **データベース**: IndexedDB (Dexie.js)
- **日付操作**: date-fns
- **バリデーション**: Zod

## プロジェクト構造

```
app/
├── src/
│   ├── components/       # Reactコンポーネント
│   │   ├── import-export/  # インポート/エクスポート
│   │   ├── task/          # タスク関連
│   │   ├── filter/        # フィルタリング
│   │   └── ui/            # 共通UIコンポーネント
│   ├── db/               # Dexie.js データベース
│   ├── repositories/     # データアクセス層
│   ├── services/         # ビジネスロジック
│   ├── types/            # TypeScript型定義
│   └── App.tsx           # メインアプリケーション
└── docs/                 # ドキュメント
```

## セットアップ

### 前提条件
- Node.js 18以上
- npm

### インストール

```bash
cd app
npm install
```

### 開発サーバー起動

```bash
npm run dev
```

ブラウザで http://localhost:5173 を開きます。

### ビルド

```bash
npm run build
```

ビルド成果物は `dist/` ディレクトリに出力されます。

## 使い方

### 1. Scrapboxからタスクをインポート

1. 「インポート」ボタンをクリック
2. Scrapboxのタスクページのテキストを貼り付け
3. 「インポート」をクリック

**サンプルフォーマット:**
```
バーガーキング ワッパー無料 アプリ 2025 BD
from [バースデークーポンを使う 2025]
[leaves.icon] [2025-08-02]
[stem.icon][生活管理] [Assigned to cak]
[Status_completed]
[Stage_active]
Start Date [2025-08-01] Due Date [2025-09-30]
```

複数のタスクをインポートする場合は、空行または `---` で区切ります。

### 2. タスク一覧の確認

インポートされたタスクが一覧表示されます。

### 3. Scrapboxへエクスポート

1. 「エクスポート」ボタンをクリック
2. 「クリップボードにコピー」をクリック
3. Scrapboxに貼り付け

## Scrapboxデータ形式

### パース可能な形式

- `from [ページ名]` - 切り出し元ページ
- `[name.icon]` - アイコン
- `[Status_xxx]` - ステータス
- `[Stage_xxx]` - ステージ
- `[Assigned to xxx]` - 担当者
- `Start Date [YYYY-MM-DD]` - 開始日
- `Due Date [YYYY-MM-DD]` - 期限
- `[stem.icon][カテゴリ名]` - カテゴリ

## ライセンス

MIT

## 貢献

Issue、Pull Requestを歓迎します。

## ドキュメント

詳細な設計ドキュメントは `docs/` ディレクトリを参照してください：
- [要件定義](docs/requirements.md)
- [設計書](docs/design.md)
- [実装計画](docs/implementation-plan.md)
