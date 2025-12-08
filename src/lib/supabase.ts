import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Supabaseの初期化をオプショナルにする（環境変数がなくても動作するように）
let supabase: SupabaseClient | null = null;

if (supabaseUrl && supabaseAnonKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    });
    console.log('Supabaseクライアントが初期化されました');
  } catch (error) {
    console.error('Supabaseの初期化に失敗しました:', error);
  }
} else {
  console.error('Supabaseの環境変数が設定されていません。');
  console.error('VITE_SUPABASE_URL:', supabaseUrl ? '設定済み' : '未設定');
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '設定済み' : '未設定');
}

export { supabase };

export interface DogFood {
  id: string;
  name: string;
  brand: string;
  min_age_months: number;
  max_age_months: number | null;
  min_weight_kg: number;
  max_weight_kg: number | null;
  allergens: string[];
  benefits: string[];
  recommended_for: string[];
  price_range: string;
  description: string;
  image_url: string;
  created_at: string;
  // 楽天API用の追加フィールド
  item_url?: string;
  shop_name?: string;
  price?: number;
  review_average?: number;
  review_count?: number;
}

export interface SearchCriteria {
  dog_age_months: number;
  dog_breed: string;
  dog_weight_kg: number;
  food_type: 'ドッグフード' | 'おやつ';
  reasons: string[];
  snack_types: string[]; // おやつの系統
  allergies: string[];
  diseases: string[];
  additive_free: '無添加' | '指定なし' | null;
}

export interface SearchHistory extends SearchCriteria {
  id: string;
  created_at: string;
}

export interface PurchaseHistory {
  id: string;
  item_name: string;
  item_url: string;
  price: number | null;
  image_url: string | null;
  shop_name: string | null;
  purchased_at: string;
  created_at: string;
}
