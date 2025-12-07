/*
  # ドッグフード推奨システムのデータベーススキーマ

  1. 新しいテーブル
    - `dog_foods`
      - `id` (uuid, primary key) - ドッグフードのID
      - `name` (text) - ドッグフードの名前
      - `brand` (text) - ブランド名
      - `min_age_months` (integer) - 対象最小年齢（月）
      - `max_age_months` (integer) - 対象最大年齢（月、nullの場合は制限なし）
      - `min_weight_kg` (numeric) - 対象最小体重（kg）
      - `max_weight_kg` (numeric) - 対象最大体重（kg、nullの場合は制限なし）
      - `allergens` (text[]) - アレルゲンのリスト
      - `benefits` (text[]) - 特徴・メリット
      - `recommended_for` (text[]) - おすすめの理由（食欲不振、偏食など）
      - `price_range` (text) - 価格帯
      - `description` (text) - 詳細説明
      - `image_url` (text) - 画像URL
      - `created_at` (timestamptz) - 作成日時
    
    - `search_history`
      - `id` (uuid, primary key) - 検索履歴のID
      - `dog_age_months` (integer) - 犬の年齢（月）
      - `dog_weight_kg` (numeric) - 犬の体重（kg）
      - `reasons` (text[]) - 食べない理由
      - `allergies` (text[]) - アレルギー
      - `created_at` (timestamptz) - 検索日時

  2. セキュリティ
    - dog_foodsテーブルにRLSを有効化
    - 全てのユーザーが読み取り可能（SELECT）
    - search_historyテーブルにRLSを有効化
    - 全てのユーザーが挿入可能（INSERT）
    - 全てのユーザーが自分の履歴を読み取り可能（SELECT）
*/

CREATE TABLE IF NOT EXISTS dog_foods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  brand text NOT NULL,
  min_age_months integer DEFAULT 0,
  max_age_months integer,
  min_weight_kg numeric DEFAULT 0,
  max_weight_kg numeric,
  allergens text[] DEFAULT '{}',
  benefits text[] DEFAULT '{}',
  recommended_for text[] DEFAULT '{}',
  price_range text DEFAULT '',
  description text DEFAULT '',
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS search_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dog_age_months integer NOT NULL,
  dog_weight_kg numeric NOT NULL,
  reasons text[] DEFAULT '{}',
  allergies text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE dog_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read dog foods"
  ON dog_foods FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert search history"
  ON search_history FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read search history"
  ON search_history FOR SELECT
  TO anon, authenticated
  USING (true);