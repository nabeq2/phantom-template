-- E.log Database Schema

-- 1. 豆マスタ (beans)
CREATE TABLE IF NOT EXISTS beans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID DEFAULT auth.uid(), -- ユーザー認証用
  shop_name TEXT,
  country TEXT,
  process TEXT,
  roast_level TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. 抽出記録 (logs)
CREATE TABLE IF NOT EXISTS logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID DEFAULT auth.uid(),
  bean_id UUID REFERENCES beans(id) ON DELETE CASCADE,
  mode TEXT CHECK (mode IN ('daily', 'lab')),
  grinder TEXT,
  grind_size TEXT,
  water_temp INTEGER,
  total_weight INTEGER,
  evaluation INTEGER,
  memo TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS (Row Level Security) の設定
-- ユーザーが自分のデータのみを操作できるようにする
ALTER TABLE beans ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select for now" ON beans FOR SELECT USING (true);
CREATE POLICY "Allow public insert for now" ON beans FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public select for now" ON logs FOR SELECT USING (true);
CREATE POLICY "Allow public insert for now" ON logs FOR INSERT WITH CHECK (true);
