import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // セッションを取得
    if (supabase) {
      console.log('Supabase初期化済み、セッション取得中...');
      supabase.auth.getSession().then(({ data: { session }, error }) => {
        if (error) {
          console.error('セッション取得エラー:', error);
        }
        console.log('現在のセッション:', session);
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      });

      // 認証状態の変化を監視
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        console.log('認証状態変化:', event, session);
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      });

      return () => subscription.unsubscribe();
    } else {
      console.warn('Supabaseが初期化されていません。環境変数を確認してください。');
      setLoading(false);
    }
  }, []);

  const signUp = async (email: string, password: string) => {
    if (!supabase) {
      console.error('Supabaseが初期化されていません');
      return { error: { message: 'Supabaseが初期化されていません。環境変数を確認してください。' } };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.error('サインアップエラー:', error);
        return { error };
      }

      console.log('サインアップ成功:', data);
      return { error: null };
    } catch (err) {
      console.error('サインアップ例外:', err);
      return { error: { message: err instanceof Error ? err.message : 'サインアップに失敗しました' } };
    }
  };

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      console.error('Supabaseが初期化されていません');
      return { error: { message: 'Supabaseが初期化されていません。環境変数を確認してください。' } };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('ログインエラー:', error);
        return { error };
      }

      console.log('ログイン成功:', data);
      return { error: null };
    } catch (err) {
      console.error('ログイン例外:', err);
      return { error: { message: err instanceof Error ? err.message : 'ログインに失敗しました' } };
    }
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
  };

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

