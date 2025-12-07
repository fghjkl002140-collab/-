import { useState } from 'react';
import { CheckCircle, AlertCircle, Package, ExternalLink, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { DogFood } from '../lib/supabase';
import { savePurchaseHistory } from '../lib/searchLogic';

interface SearchResultsProps {
  results: DogFood[];
  searchPerformed: boolean;
}

interface FoodItemProps {
  food: DogFood;
  index: number;
}

// 商品名を簡潔に表示する関数（最大40文字）
function truncateProductName(name: string, maxLength: number = 40): string {
  if (name.length <= maxLength) {
    return name;
  }
  return name.substring(0, maxLength) + '...';
}

export default function SearchResults({ results, searchPerformed }: SearchResultsProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  if (!searchPerformed) {
    return null;
  }

  if (results.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
        <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          条件に合うフードが見つかりませんでした
        </h3>
        <p className="text-gray-600">
          条件を変更して再度検索してみてください
        </p>
      </div>
    );
  }

  // ページネーション計算
  const totalPages = Math.ceil(results.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentResults = results.slice(startIndex, endIndex);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-6 h-6 text-green-500" />
          <h3 className="text-2xl font-bold text-gray-800">
            おすすめのドッグフード（{results.length}件）
          </h3>
        </div>
        {totalPages > 1 && (
          <div className="text-sm text-gray-600">
            {currentPage} / {totalPages} ページ
          </div>
        )}
      </div>

      <div className="grid gap-6">
        {currentResults.map((food, index) => (
          <FoodItem 
            key={food.id} 
            food={food} 
            index={startIndex + index + 1} 
          />
        ))}
      </div>

      {/* ページネーション */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="前のページ"
          >
            <ChevronLeft className="w-4 h-4" />
            前へ
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
              // 現在のページの前後2ページまで表示
              if (
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 2 && page <= currentPage + 2)
              ) {
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      currentPage === page
                        ? 'bg-blue-500 text-white'
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                    aria-label={`ページ ${page}`}
                  >
                    {page}
                  </button>
                );
              } else if (
                page === currentPage - 3 ||
                page === currentPage + 3
              ) {
                return (
                  <span key={page} className="px-2 text-gray-500">
                    ...
                  </span>
                );
              }
              return null;
            })}
          </div>

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="次のページ"
          >
            次へ
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

function FoodItem({ food, index }: FoodItemProps) {
  const [imageError, setImageError] = useState(false);
  const hasImage = food.image_url && food.image_url.trim() && !imageError;

  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden">
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className="relative w-24 h-24 flex-shrink-0">
            {hasImage ? (
              <img
                src={food.image_url}
                alt={food.name}
                className="w-full h-full object-cover rounded-xl border border-gray-200"
                loading="lazy"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl w-full h-full flex items-center justify-center">
                <Package className="w-8 h-8 text-white" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="flex-1">
            {/* 商品名と値段 */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <span className="inline-block bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full mb-2">
                  おすすめ度 #{index + 1}
                </span>
                <h4 className="text-xl font-bold text-gray-800" title={food.name}>
                  {truncateProductName(food.name)}
                </h4>
              </div>
              <div className="text-right ml-4">
                <span className="text-lg font-bold text-blue-600">
                  {food.price_range}
                </span>
                {food.price && (
                  <p className="text-xs text-gray-500 mt-1">
                    {food.price.toLocaleString()}円
                  </p>
                )}
              </div>
            </div>

            {/* レビュー */}
            {food.review_average && food.review_count && (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-semibold text-gray-700">
                    {food.review_average.toFixed(1)}
                  </span>
                </div>
                <span className="text-sm text-gray-500">
                  ({food.review_count.toLocaleString()}件のレビュー)
                </span>
              </div>
            )}

            {/* 対象 */}
            <div className="mb-3">
              <h5 className="text-sm font-semibold text-gray-700 mb-1">
                対象
              </h5>
              <p className="text-sm text-gray-600">
                年齢: {food.min_age_months}ヶ月〜
                {food.max_age_months ? `${food.max_age_months}ヶ月` : '制限なし'} / 
                体重: {food.min_weight_kg}kg〜
                {food.max_weight_kg ? `${food.max_weight_kg}kg` : '制限なし'}
              </p>
            </div>

            {/* 特徴・メリット */}
            {food.benefits.length > 0 && (
              <div className="mb-3">
                <h5 className="text-sm font-semibold text-gray-700 mb-1">
                  特徴・メリット
                </h5>
                <div className="flex flex-wrap gap-2">
                  {food.benefits.map((benefit) => (
                    <span
                      key={benefit}
                      className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full"
                    >
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* こんな人におすすめ */}
            {food.recommended_for.length > 0 && (
              <div className="mb-4">
                <h5 className="text-sm font-semibold text-gray-700 mb-1">
                  こんな人におすすめ
                </h5>
                <div className="flex flex-wrap gap-2">
                  {food.recommended_for.map((reason) => (
                    <span
                      key={reason}
                      className="bg-green-50 text-green-700 text-xs px-3 py-1 rounded-full font-medium"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 楽天市場へのリンク */}
            {food.item_url && food.item_url.trim() && food.item_url.startsWith('http') && (
              <a
                href={food.item_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  // クリック時に購入履歴を保存（リンクの動作を全くブロックしない）
                  // preventDefault()やstopPropagation()は呼ばない
                  // 完全に非同期で実行
                  savePurchaseHistory(food);
                }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all shadow-md hover:shadow-lg"
                aria-label={`${food.name}を楽天市場で見る`}
              >
                <span>楽天市場で見る</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
