import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, X, LogOut, User } from 'lucide-react';
import { PurchaseHistory } from '../lib/supabase';
import { getPurchaseHistory } from '../lib/searchLogic';
import { useAuth } from '../contexts/AuthContext';

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [purchases, setPurchases] = useState<PurchaseHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (isOpen) {
      loadPurchaseHistory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const loadPurchaseHistory = async () => {
    setIsLoading(true);
    const data = await getPurchaseHistory(10); // 最新10件を取得
    setPurchases(data);
    setIsLoading(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <>
      {/* メニューボタン（モバイル用） */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4 z-50 p-2.5 bg-white rounded-xl shadow-md hover:shadow-lg transition-all lg:hidden group"
          aria-label="Open menu"
        >
          <div className="flex flex-col gap-1.5 w-6 h-5 justify-center">
            <span className="block h-0.5 w-full bg-gray-700 rounded-full transition-all group-hover:bg-gray-900"></span>
            <span className="block h-0.5 w-full bg-gray-700 rounded-full transition-all group-hover:bg-gray-900"></span>
            <span className="block h-0.5 w-full bg-gray-700 rounded-full transition-all group-hover:bg-gray-900"></span>
          </div>
        </button>
      )}

      {/* サイドバー */}
      <div
        className={`fixed top-0 left-0 h-full bg-white shadow-2xl z-40 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 w-80 overflow-y-auto border-r border-gray-200`}
      >
        <div className="p-6">
          {/* ヘッダー */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-800">Menu</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* ユーザー情報 */}
          {user && (
            <div className="mb-6 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">
                    {user.email}
                  </p>
                  <p className="text-xs text-gray-500">ログイン中</p>
                </div>
              </div>
            </div>
          )}

          {/* ナビゲーションメニュー */}
          <nav className="space-y-2 mb-8">
            <button
              onClick={() => {
                navigate('/');
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive('/')
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="font-medium">ホーム</span>
            </button>
          </nav>

          {/* 購入履歴セクション */}
          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingBag className="w-5 h-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-800">購入履歴</h3>
            </div>

            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">Loading...</p>
              </div>
            ) : purchases.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">
                  購入履歴がありません
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto">
                {purchases.map((purchase) => (
                  <a
                    key={purchase.id}
                    href={purchase.item_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      {purchase.image_url ? (
                        <img
                          src={purchase.image_url}
                          alt={purchase.item_name}
                          className="w-12 h-12 object-cover rounded-lg border border-gray-200 flex-shrink-0"
                          loading="lazy"
                        />
                      ) : (
                        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-lg w-12 h-12 flex items-center justify-center flex-shrink-0">
                          <ShoppingBag className="w-6 h-6 text-white" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-gray-800 truncate mb-1">
                          {purchase.item_name}
                        </h4>
                        <div className="flex items-center justify-between">
                          {purchase.price && (
                            <span className="text-xs font-semibold text-blue-600">
                              ¥{purchase.price.toLocaleString()}
                            </span>
                          )}
                          <span className="text-xs text-gray-500">
                            {formatDate(purchase.purchased_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* ログアウトボタン */}
          <div className="border-t border-gray-200 pt-6 mt-6">
            <button
              onClick={async () => {
                await signOut();
                navigate('/login');
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">ログアウト</span>
            </button>
          </div>
        </div>
      </div>

      {/* オーバーレイ（モバイル用） */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}

