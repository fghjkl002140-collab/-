/*
  # ユーザー認証機能の追加

  1. テーブルにuser_idカラムを追加
    - `search_history`テーブルに`user_id`を追加
    - `purchase_history`テーブルに`user_id`を追加

  2. RLSポリシーの更新
    - 各ユーザーは自分のデータのみアクセス可能
    - 認証済みユーザーのみデータを挿入可能
*/

-- search_historyテーブルにuser_idを追加
ALTER TABLE search_history 
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- purchase_historyテーブルにuser_idを追加
ALTER TABLE purchase_history 
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- 既存のRLSポリシーを削除
DROP POLICY IF EXISTS "Anyone can insert search history" ON search_history;
DROP POLICY IF EXISTS "Anyone can read search history" ON search_history;
DROP POLICY IF EXISTS "Anyone can insert purchase history" ON purchase_history;
DROP POLICY IF EXISTS "Anyone can read purchase history" ON purchase_history;

-- search_historyテーブルの新しいRLSポリシー
-- 認証済みユーザーは自分の検索履歴のみ挿入可能
CREATE POLICY "Users can insert their own search history"
  ON search_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 認証済みユーザーは自分の検索履歴のみ読み取り可能
CREATE POLICY "Users can read their own search history"
  ON search_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 認証済みユーザーは自分の検索履歴のみ削除可能
CREATE POLICY "Users can delete their own search history"
  ON search_history FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- purchase_historyテーブルの新しいRLSポリシー
-- 認証済みユーザーは自分の購入履歴のみ挿入可能
CREATE POLICY "Users can insert their own purchase history"
  ON purchase_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 認証済みユーザーは自分の購入履歴のみ読み取り可能
CREATE POLICY "Users can read their own purchase history"
  ON purchase_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- user_idにインデックスを追加（パフォーマンス向上）
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_purchase_history_user_id ON purchase_history(user_id);

