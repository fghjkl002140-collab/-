/*
  # 購入履歴テーブルの作成

  1. 新しいテーブル
    - `purchase_history`
      - `id` (uuid, primary key) - 購入履歴のID
      - `item_name` (text) - 商品名
      - `item_url` (text) - 商品URL
      - `price` (numeric) - 購入価格
      - `image_url` (text) - 商品画像URL
      - `shop_name` (text) - 販売店名
      - `purchased_at` (timestamptz) - 購入日時
      - `created_at` (timestamptz) - 作成日時

  2. セキュリティ
    - purchase_historyテーブルにRLSを有効化
    - 全てのユーザーが挿入可能（INSERT）
    - 全てのユーザーが読み取り可能（SELECT）
*/

CREATE TABLE IF NOT EXISTS purchase_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_name text NOT NULL,
  item_url text NOT NULL,
  price numeric,
  image_url text,
  shop_name text,
  purchased_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE purchase_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert purchase history"
  ON purchase_history FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read purchase history"
  ON purchase_history FOR SELECT
  TO anon, authenticated
  USING (true);

