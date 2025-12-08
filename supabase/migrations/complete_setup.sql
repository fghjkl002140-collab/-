/*
  # 完全なデータベースセットアップ（すべてのマイグレーションを含む）

  このスクリプトは、テーブル作成からユーザー認証機能まで、すべてのマイグレーションを実行します。
  順番に実行してください。
*/

-- ============================================
-- ステップ1: 基本テーブルの作成
-- ============================================

-- dog_foodsテーブルの作成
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

-- search_historyテーブルの作成
CREATE TABLE IF NOT EXISTS search_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dog_age_months integer NOT NULL,
  dog_weight_kg numeric NOT NULL,
  reasons text[] DEFAULT '{}',
  allergies text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- purchase_historyテーブルの作成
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

-- ============================================
-- ステップ2: RLSの有効化
-- ============================================

ALTER TABLE dog_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_history ENABLE ROW LEVEL SECURITY;

-- ============================================
-- ステップ3: search_historyテーブルにカラムを追加
-- ============================================

DO $$
BEGIN
  -- dog_breedカラムの追加
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'search_history' AND column_name = 'dog_breed'
  ) THEN
    ALTER TABLE search_history ADD COLUMN dog_breed text;
  END IF;

  -- food_typeカラムの追加
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'search_history' AND column_name = 'food_type'
  ) THEN
    ALTER TABLE search_history ADD COLUMN food_type text DEFAULT 'ドッグフード';
  END IF;

  -- snack_typesカラムの追加
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'search_history' AND column_name = 'snack_types'
  ) THEN
    ALTER TABLE search_history ADD COLUMN snack_types text[] DEFAULT '{}';
  END IF;

  -- diseasesカラムの追加
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'search_history' AND column_name = 'diseases'
  ) THEN
    ALTER TABLE search_history ADD COLUMN diseases text[] DEFAULT '{}';
  END IF;

  -- additive_freeカラムの追加
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'search_history' AND column_name = 'additive_free'
  ) THEN
    ALTER TABLE search_history ADD COLUMN additive_free text;
  END IF;
END $$;

-- ============================================
-- ステップ4: ユーザー認証機能の追加（user_idカラム）
-- ============================================

-- search_historyテーブルにuser_idを追加
ALTER TABLE search_history 
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- purchase_historyテーブルにuser_idを追加
ALTER TABLE purchase_history 
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- ============================================
-- ステップ5: 古いRLSポリシーを削除
-- ============================================

DROP POLICY IF EXISTS "Anyone can insert search history" ON search_history;
DROP POLICY IF EXISTS "Anyone can read search history" ON search_history;
DROP POLICY IF EXISTS "Anyone can insert purchase history" ON purchase_history;
DROP POLICY IF EXISTS "Anyone can read purchase history" ON purchase_history;

-- ============================================
-- ステップ6: 新しいRLSポリシーの作成（ユーザーごとに分離）
-- ============================================

-- 既存のポリシーを削除（重複を避けるため）
DROP POLICY IF EXISTS "Anyone can read dog foods" ON dog_foods;
DROP POLICY IF EXISTS "Users can insert their own search history" ON search_history;
DROP POLICY IF EXISTS "Users can read their own search history" ON search_history;
DROP POLICY IF EXISTS "Users can delete their own search history" ON search_history;
DROP POLICY IF EXISTS "Users can insert their own purchase history" ON purchase_history;
DROP POLICY IF EXISTS "Users can read their own purchase history" ON purchase_history;

-- dog_foodsテーブルのポリシー（全員が読み取り可能）
CREATE POLICY "Anyone can read dog foods"
  ON dog_foods FOR SELECT
  TO anon, authenticated
  USING (true);

-- search_historyテーブルのポリシー
CREATE POLICY "Users can insert their own search history"
  ON search_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read their own search history"
  ON search_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own search history"
  ON search_history FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- purchase_historyテーブルのポリシー
CREATE POLICY "Users can insert their own purchase history"
  ON purchase_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read their own purchase history"
  ON purchase_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================
-- ステップ7: インデックスの追加（パフォーマンス向上）
-- ============================================

CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_purchase_history_user_id ON purchase_history(user_id);

-- 完了メッセージ
DO $$
BEGIN
  RAISE NOTICE 'データベースセットアップが完了しました！';
END $$;

