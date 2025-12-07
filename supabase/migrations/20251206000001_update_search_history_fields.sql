/*
  # 検索履歴テーブルに新しいフィールドを追加

  1. 変更内容
    - `search_history`テーブルに以下のカラムを追加
      - `food_type` (text) - フードタイプ（ドッグフード/おやつ）
      - `snack_types` (text[]) - おやつの系統
      - `diseases` (text[]) - 病気・症状
      - `additive_free` (text) - 無添加の指定
*/

DO $$
BEGIN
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

