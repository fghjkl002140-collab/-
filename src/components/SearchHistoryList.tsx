import { useEffect, useState } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { SearchHistory, SearchCriteria } from '../lib/supabase';
import { getSearchHistory } from '../lib/searchLogic';
import { supabase } from '../lib/supabase';

interface SearchHistoryListProps {
  onSelectHistory: (criteria: SearchCriteria) => void;
}

export default function SearchHistoryList({ onSelectHistory }: SearchHistoryListProps) {
  const [histories, setHistories] = useState<SearchHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsLoading(true);
    const data = await getSearchHistory(5); // 最新5件を取得
    setHistories(data);
    setIsLoading(false);
  };

  const deleteHistory = async (id: string) => {
    if (!supabase) return;

    // 現在のユーザーIDを取得
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('search_history')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id); // 自分の履歴のみ削除可能

    if (error) {
      console.error('Error deleting search history:', error);
    } else {
      loadHistory(); // 再読み込み
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  if (isLoading) {
    return null;
  }

  if (histories.length === 0) {
    return null;
  }

  return (
    <div className="mb-8 bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-gray-600" />
        <h3 className="text-lg font-semibold text-gray-800">最近の検索履歴</h3>
      </div>
      <div className="space-y-2">
        {histories.map((history) => (
          <div
            key={history.id}
            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <button
              onClick={() => onSelectHistory(history)}
              className="flex-1 text-left"
            >
              <div className="text-sm text-gray-800">
                <span className="font-medium">{history.dog_breed || '未設定'}</span>
                {' '}・{' '}
                <span>{history.dog_age_months}ヶ月</span>
                {' '}・{' '}
                <span>{history.dog_weight_kg}kg</span>
                {' '}・{' '}
                <span>{history.food_type || 'ドッグフード'}</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {formatDate(history.created_at)}
              </div>
            </button>
            <button
              onClick={() => deleteHistory(history.id)}
              className="ml-2 p-2 text-gray-400 hover:text-red-500 transition-colors"
              aria-label="履歴を削除"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

