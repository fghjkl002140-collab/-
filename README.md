# ドッグフード検索アプリ

愛犬の情報を入力して、最適なドッグフードを検索できるアプリケーションです。楽天市場APIを使用してリアルタイムで商品を検索します。

## 機能

- 愛犬の年齢、体重、犬種に基づいた検索
- フードを食べない理由やアレルギー情報の考慮
- 楽天市場の商品検索結果を表示
- レビュー評価とレビュー数の表示
- 楽天市場への直接リンク

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.example`をコピーして`.env`ファイルを作成し、必要な環境変数を設定してください。

```bash
cp .env.example .env
```

`.env`ファイルに以下の情報を設定：

- **VITE_SUPABASE_URL**: SupabaseプロジェクトのURL
- **VITE_SUPABASE_ANON_KEY**: Supabaseの匿名キー
- **VITE_RAKUTEN_APPLICATION_ID**: 楽天APIのアプリケーションID

### 3. 楽天APIのアプリケーションIDの取得方法

1. [楽天ウェブサービス](https://webservice.rakuten.co.jp/app/create)にアクセス
2. 楽天アカウントでログイン
3. 「アプリ登録」をクリック
4. アプリ名、説明などを入力して登録
5. 発行されたアプリケーションIDを`.env`ファイルの`VITE_RAKUTEN_APPLICATION_ID`に設定

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:5173` を開いてアプリケーションを確認できます。

## ビルド

本番環境用のビルド：

```bash
npm run build
```

ビルドされたファイルは`dist`ディレクトリに出力されます。

## Vercelへのデプロイ

### 方法1: Vercel CLIを使用（推奨）

1. **Vercel CLIのインストール**

```bash
npm i -g vercel
```

2. **Vercelにログイン**

```bash
vercel login
```

3. **プロジェクトをデプロイ**

```bash
vercel
```

初回デプロイ時は、いくつかの質問に答えます：
- Set up and deploy? → **Y**
- Which scope? → アカウントを選択
- Link to existing project? → **N**（新規プロジェクトの場合）
- Project name? → プロジェクト名を入力（またはEnterでデフォルト）
- Directory? → **./**（現在のディレクトリ）

4. **環境変数の設定**

デプロイ後、Vercelのダッシュボードで環境変数を設定します：

1. [Vercel Dashboard](https://vercel.com/dashboard)にアクセス
2. プロジェクトを選択
3. Settings → Environment Variables に移動
4. 以下の環境変数を追加：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RAKUTEN_APPLICATION_ID`
   - `VITE_RAKUTEN_AFFILIATE_ID`

5. **本番環境へのデプロイ**

```bash
vercel --prod
```

### 方法2: GitHub経由でデプロイ

1. **GitHubにリポジトリをプッシュ**

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo-url>
git push -u origin main
```

2. **Vercelでプロジェクトをインポート**

1. [Vercel Dashboard](https://vercel.com/dashboard)にアクセス
2. "Add New..." → "Project" をクリック
3. GitHubリポジトリを選択
4. プロジェクト設定：
   - Framework Preset: **Vite**
   - Root Directory: **./**
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. 環境変数を設定（上記の方法1の手順4を参照）
6. "Deploy" をクリック

### 環境変数の設定

Vercelダッシュボードで以下の環境変数を設定してください：

| 変数名 | 説明 |
|--------|------|
| `VITE_SUPABASE_URL` | SupabaseプロジェクトのURL |
| `VITE_SUPABASE_ANON_KEY` | Supabaseの匿名キー |
| `VITE_RAKUTEN_APPLICATION_ID` | 楽天APIのアプリケーションID |
| `VITE_RAKUTEN_AFFILIATE_ID` | 楽天APIのアフィリエイトID |

**注意**: 環境変数を変更した後は、再デプロイが必要です。

## 技術スタック

- **React** - UIライブラリ
- **TypeScript** - 型安全性
- **Vite** - ビルドツール
- **Tailwind CSS** - スタイリング
- **Supabase** - データベース（検索履歴保存用）
- **楽天市場API** - 商品検索

## ライセンス

MIT

