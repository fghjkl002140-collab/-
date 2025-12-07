import { useEffect, useState } from 'react';
import { ShoppingBag, ExternalLink, Calendar } from 'lucide-react';
import { PurchaseHistory } from '../lib/supabase';
import { getPurchaseHistory } from '../lib/searchLogic';

export default function PurchaseHistoryPage() {
  const [purchases, setPurchases] = useState<PurchaseHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPurchaseHistory();
  }, []);

  const loadPurchaseHistory = async () => {
    setIsLoading(true);
    const data = await getPurchaseHistory(50);
    setPurchases(data);
    setIsLoading(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-12 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">

            <div className="flex items-center gap-3 mb-8">
              <div className="bg-gradient-to-br from-orange-500 to-red-500 p-3 rounded-2xl">
                <ShoppingBag className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-800">購入履歴</h1>
            </div>
          </div>

          {isLoading ? (
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
              <p className="text-gray-600">読み込み中...</p>
            </div>
          ) : purchases.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
              <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                購入履歴がありません
              </h3>
              <p className="text-gray-600">
                楽天市場で商品を購入すると、ここに履歴が表示されます
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <p className="text-sm text-gray-600 mb-4">
                  合計 {purchases.length}件の購入履歴
                </p>
              </div>

              <div className="grid gap-4">
                {purchases.map((purchase) => (
                  <div
                    key={purchase.id}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden"
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        {purchase.image_url ? (
                          <img
                            src={purchase.image_url}
                            alt={purchase.item_name}
                            className="w-20 h-20 object-cover rounded-xl border border-gray-200 flex-shrink-0"
                            loading="lazy"
                          />
                        ) : (
                          <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl w-20 h-20 flex items-center justify-center flex-shrink-0">
                            <ShoppingBag className="w-8 h-8 text-white" />
                          </div>
                        )}

                        <div className="flex-1">
                          <h4 className="text-lg font-bold text-gray-800 mb-2">
                            {purchase.item_name}
                          </h4>

                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            {purchase.shop_name && (
                              <span>販売店: {purchase.shop_name}</span>
                            )}
                            {purchase.price && (
                              <span className="font-semibold text-blue-600">
                                ¥{purchase.price.toLocaleString()}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                            <Calendar className="w-4 h-4" />
                            <span>購入日: {formatDate(purchase.purchased_at)}</span>
                          </div>

                          {purchase.item_url && (
                            <a
                              href={purchase.item_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                            >
                              <span>商品ページを見る</span>
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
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

