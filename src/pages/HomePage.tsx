import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dog } from 'lucide-react';
import DogInfoForm from '../components/DogInfoForm';
import SearchHistoryList from '../components/SearchHistoryList';
import ErrorMessage from '../components/ErrorMessage';
import { SearchCriteria } from '../lib/supabase';
import { searchDogFoods, saveSearchHistory } from '../lib/searchLogic';

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCriteria, setSelectedCriteria] = useState<SearchCriteria | null>(null);
  const navigate = useNavigate();

  const handleSearch = async (criteria: SearchCriteria) => {
    setIsLoading(true);
    setError(null); // エラーをクリア
    setSelectedCriteria(null); // 選択した履歴をクリア

    try {
      console.log('検索開始:', criteria);
      const foods = await searchDogFoods(criteria);
      console.log('検索結果:', { count: foods.length, foods: foods.slice(0, 3) });
      
      await saveSearchHistory(criteria);

      // 検索結果が空でも結果ページに遷移する（「見つかりませんでした」メッセージを表示するため）
      navigate('/results', {
        state: {
          results: foods,
          criteria
        }
      });
    } catch (error) {
      console.error('Search failed:', error);
      const errorMessage = error instanceof Error 
        ? error.message 
        : '不明なエラーが発生しました';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {error && (
        <ErrorMessage 
          message={error} 
          onClose={() => setError(null)} 
        />
      )}
      <div className="container mx-auto px-4 py-12 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-2xl">
              <Dog className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-gray-800 flex flex-col gap-2">
              <span className="font-bold text-2xl md:text-3xl whitespace-nowrap">ドッグフードおやつ検索</span>
              <span className="font-normal text-gray-600 text-sm md:text-base">フードを食べない愛犬のために</span>
              <span className="font-normal text-gray-600 text-sm md:text-base">最適なドッグフードとおやつを見つけましょう</span>
            </h1>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <SearchHistoryList onSelectHistory={setSelectedCriteria} />
          <DogInfoForm 
            onSearch={handleSearch} 
            isLoading={isLoading}
            initialCriteria={selectedCriteria}
          />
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
