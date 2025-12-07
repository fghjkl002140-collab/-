import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Dog, ArrowLeft } from 'lucide-react';
import SearchResults from '../components/SearchResults';
import { DogFood } from '../lib/supabase';

interface ResultsPageState {
  results: DogFood[];
  criteria?: unknown;
}

export default function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // 型安全なstateの取得
  const state = location.state as ResultsPageState | null;
  const results: DogFood[] = state?.results || [];

  useEffect(() => {
    // stateがない場合のみホームにリダイレクト
    // 検索結果が空の場合は結果ページを表示する（「見つかりませんでした」メッセージを表示するため）
    if (!state || !Array.isArray(state.results)) {
      console.log('ResultsPage: stateがないため、ホームにリダイレクトします');
      navigate('/', { replace: true });
    } else {
      console.log('ResultsPage: 検索結果を表示します', { resultCount: state.results.length });
    }
  }, [state, navigate]);

  // stateがない場合は何も表示しない（リダイレクト中）
  if (!state || !Array.isArray(state.results)) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-12 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors mb-6"
              aria-label="新しい検索をする"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              新しい検索をする
            </button>

            <div className="flex items-center gap-3 mb-8">
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-2xl">
                <Dog className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-800">検索結果</h1>
            </div>
          </div>

          <SearchResults results={results} searchPerformed={true} />
        </div>
      </div>

      <footer className="mt-16 py-8 text-center text-gray-600">
        <div className="space-y-1">
          <p className="text-sm font-medium">愛犬の健康の為、獣医師に相談の上</p>
          <p className="text-sm">ドッグフードを選択してください</p>
        </div>
      </footer>
    </div>
  );
}
