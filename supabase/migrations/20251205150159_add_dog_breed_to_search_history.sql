/*
  # 検索履歴テーブルに犬種カラムを追加

  1. 変更内容
    - `search_history`テーブルに`dog_breed`カラムを追加
      - `dog_breed` (text) - 犬の品種

  2. 注意事項
    - 既存のレコードにはNULL値が設定される
    - 新しい検索では必須フィールドとして扱われる
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'search_history' AND column_name = 'dog_breed'
  ) THEN
    ALTER TABLE search_history ADD COLUMN dog_breed text;
  END IF;
END $$;
