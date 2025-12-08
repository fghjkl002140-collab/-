import { DogFood, SearchCriteria, SearchHistory, PurchaseHistory, supabase } from './supabase';
import { searchRakutenDogFoods, generateSearchKeyword, RakutenItem } from './rakutenApi';

// 楽天APIのアイテムをDogFood型に変換
function convertRakutenItemToDogFood(
  item: RakutenItem,
  criteria: SearchCriteria,
  index: number
): DogFood {
  // 価格範囲を文字列で表現
  const formatPrice = (price: number): string => {
    if (price < 1000) {
      return `¥${price}`;
    } else if (price < 10000) {
      return `¥${(price / 1000).toFixed(1)}k`;
    } else {
      return `¥${(price / 10000).toFixed(1)}万`;
    }
  };

  // 商品名からブランド名を抽出（最初のスペースまで、または全角スペースまで）
  const brandMatch = item.itemName?.match(/^([^\s\u3000]+)/);
  const brand = brandMatch ? brandMatch[1] : (item.shopName || '不明');

  // 説明文を生成
  const description = item.itemCaption || item.itemName;

  // レビュー情報からメリットを生成
  const benefits: string[] = [];
  if (item.reviewAverage && item.reviewAverage >= 4.0) {
    benefits.push('高評価');
  }
  if (item.reviewCount && item.reviewCount >= 100) {
    benefits.push('人気商品');
  }

  // 推奨理由を検索条件から生成
  const recommended_for = [
    ...criteria.reasons,
    ...criteria.snack_types, // おやつの系統も推奨理由に含める
    ...criteria.diseases,
  ];
  
  // 推奨理由が空の場合はデフォルト値を設定
  if (recommended_for.length === 0) {
    recommended_for.push('おすすめ');
  }

  // 楽天市場のURLを検証・修正（rakutenApi.tsで既に修正されているが、念のため再確認）
  let itemUrl = item.itemUrl?.trim();
  if (!itemUrl || !itemUrl.startsWith('http')) {
    // itemUrlが無い、または無効な場合、itemCodeからURLを生成
    if (item.itemCode) {
      // shopUrlから店舗コードを抽出してURLを生成
      const shopMatch = item.shopUrl?.match(/rakuten\.co\.jp\/([^\/]+)/);
      if (shopMatch) {
        itemUrl = `https://item.rakuten.co.jp/${shopMatch[1]}/${item.itemCode}/`;
      } else {
        // shopUrlが無い場合、itemCodeのみでURLを生成
        itemUrl = `https://item.rakuten.co.jp/${item.itemCode}/`;
      }
    } else {
      // itemCodeも無い場合、空文字列を設定（後でエラーハンドリング）
      itemUrl = '';
    }
  }

  return {
    id: item.itemCode || `rakuten-${index}`,
    name: item.itemName || '商品名不明',
    brand: brand,
    min_age_months: 0, // 楽天APIには年齢情報がないため、デフォルト値
    max_age_months: null,
    min_weight_kg: 0, // 楽天APIには体重情報がないため、デフォルト値
    max_weight_kg: null,
    allergens: [], // 楽天APIにはアレルゲン情報がないため、空配列
    benefits: benefits,
    recommended_for: recommended_for,
    price_range: formatPrice(item.itemPrice || 0),
    description: description || '説明なし',
    image_url: item.imageUrl || (item.mediumImageUrls?.[0]?.imageUrl || ''),
    created_at: new Date().toISOString(),
    // 楽天API用の追加フィールド
    item_url: itemUrl,
    shop_name: item.shopName,
    price: item.itemPrice,
    review_average: item.reviewAverage,
    review_count: item.reviewCount,
  };
}

// スコアリング関数（楽天API用）
function scoreRakutenFood(food: DogFood, criteria: SearchCriteria): number {
  let score = 50; // ベーススコア

  // レビュー評価が高いほどスコアアップ
  if (food.review_average) {
    score += food.review_average * 10;
  }

  // レビュー数が多いほどスコアアップ
  if (food.review_count) {
    score += Math.min(food.review_count / 10, 20);
  }

  // 価格が適切な範囲にあるか（高すぎない）
  if (food.price) {
    if (food.price < 5000) {
      score += 10; // 安価
    } else if (food.price > 20000) {
      score -= 5; // 高価
    }
  }

  // 商品名に検索条件に関連するキーワードが含まれているか
  const nameLower = food.name.toLowerCase();
  if (criteria.dog_breed && nameLower.includes(criteria.dog_breed.toLowerCase())) {
    score += 15;
  }

  // フードタイプに応じたキーワード
  if (criteria.food_type === 'おやつ') {
    const snackKeywords = ['おやつ', 'スナック', 'トリーツ', 'ジャーキー', 'ビスケット', 'クッキー'];
    if (snackKeywords.some(keyword => nameLower.includes(keyword))) {
      score += 20; // おやつ関連のキーワードがある場合は高スコア
    } else {
      score -= 15; // おやつが指定されているのにキーワードがない場合はスコアを下げる
    }

    // おやつの系統に応じたキーワード
    const snackTypeKeywords: Record<string, string[]> = {
      'ビスケット': ['ビスケット', 'クッキー'],
      'ささみ': ['ささみ', 'ササミ', '鶏ささみ'],
      'ジャーキー': ['ジャーキー', 'jerky'],
      'クッキー': ['クッキー', 'ビスケット'],
      'チーズ': ['チーズ', 'cheese'],
      'ガム': ['ガム', 'gum'],
      '骨': ['骨', 'bone'],
      'デンタル': ['デンタル', '歯', 'dental'],
      'その他': [],
    };

    criteria.snack_types.forEach(snackType => {
      const keywords = snackTypeKeywords[snackType] || [];
      if (keywords.some(keyword => nameLower.includes(keyword))) {
        score += 15; // 選択したおやつの系統のキーワードがある場合は高スコア
      }
    });
  } else {
    // ドッグフードの場合、おやつ関連のキーワードがある場合はスコアを下げる
    const snackKeywords = ['おやつ', 'スナック', 'トリーツ'];
    if (snackKeywords.some(keyword => nameLower.includes(keyword))) {
      score -= 10;
    }
  }

  // アレルギー対応のキーワード
  if (criteria.allergies.length > 0) {
    const allergyKeywords = ['アレルギー対応', 'グレインフリー'];
    if (allergyKeywords.some(keyword => nameLower.includes(keyword))) {
      score += 10;
    }
  }

  // 無添加の指定
  if (criteria.additive_free === '無添加') {
    const additiveFreeKeywords = ['無添加', '無香料', '無着色', '保存料無添加', '添加物不使用'];
    if (additiveFreeKeywords.some(keyword => nameLower.includes(keyword))) {
      score += 20; // 無添加は重要なので高いスコア
    } else {
      score -= 10; // 無添加が指定されているのに無添加のキーワードがない場合はスコアを下げる
    }
  }

  // 理由に関連するキーワード
  const reasonKeywords: Record<string, string[]> = {
    '食欲不振': ['食欲', '食いつき'],
    '偏食': ['食いつき', '美味しい'],
    '歯や口の問題': ['柔らかい', 'ウェット', 'シニア'],
    '消化不良': ['消化', '胃腸'],
    '味に飽きた': ['味', 'フレーバー'],
    'フードが硬い': ['柔らかい', 'ソフト'],
    'においが気に入らない': ['香り', '匂い'],
    'ストレス': ['ストレス', 'リラックス'],
  };

  criteria.reasons.forEach(reason => {
    const keywords = reasonKeywords[reason] || [];
    if (keywords.some(keyword => nameLower.includes(keyword))) {
      score += 5;
    }
  });

  // 病気に関連するキーワード
  const diseaseKeywords: Record<string, string[]> = {
    '腎臓病': ['腎臓', '療法食', '低リン', '低タンパク'],
    '心臓病': ['心臓', '療法食', '低ナトリウム'],
    '糖尿病': ['糖尿病', '療法食', '低糖質', '低GI'],
    '肝臓病': ['肝臓', '療法食', '低タンパク'],
    '膵炎': ['膵炎', '低脂肪', '低脂質'],
    'アレルギー性皮膚炎': ['アレルギー対応', '無添加', 'グレインフリー'],
    '関節炎': ['関節', 'グルコサミン', 'コンドロイチン', 'シニア'],
    '尿路結石': ['尿路', '療法食', '低マグネシウム'],
    '肥満': ['低カロリー', 'ダイエット', '減量', 'ライト'],
    '下痢・軟便': ['消化', '胃腸', '整腸', 'プロバイオティクス'],
    '便秘': ['消化', '食物繊維', '整腸'],
    'その他': [],
  };

  criteria.diseases.forEach(disease => {
    const keywords = diseaseKeywords[disease] || [];
    if (keywords.some(keyword => nameLower.includes(keyword))) {
      score += 10; // 病気関連のキーワードは重要なのでスコアを高く設定
    }
  });

  return score;
}

export async function searchDogFoods(criteria: SearchCriteria): Promise<DogFood[]> {
  try {
    // 楽天APIで検索
    const keyword = generateSearchKeyword(criteria);
    console.log('検索キーワード:', keyword);
    
    // 楽天APIの仕様に合わせてパラメータを設定
    // hits: 1-30が推奨、最大100まで
    const rakutenItems = await searchRakutenDogFoods(keyword, {
      hits: 30, // 推奨値の30に設定（最大100まで可能）
      sort: 'standard', // 標準ソート（関連度順）
    });

    console.log(`楽天APIから${rakutenItems.length}件の商品を取得しました`);

    if (rakutenItems.length === 0) {
      console.warn('楽天APIから商品が返ってきませんでした。検索キーワードを確認してください:', keyword);
      return [];
    }

    // DogFood型に変換
    const foods = rakutenItems.map((item, index) =>
      convertRakutenItemToDogFood(item, criteria, index)
    );

    console.log(`${foods.length}件の商品をDogFood型に変換しました`);

    // スコアリングとソート
    const scoredFoods = foods.map(food => ({
      food,
      score: scoreRakutenFood(food, criteria),
    }));

    const sortedFoods = scoredFoods
      .sort((a, b) => b.score - a.score)
      .map(item => item.food);

    const finalResults = sortedFoods.slice(0, 30);
    console.log(`最終的に${finalResults.length}件の商品を返します`);

    // 上位30件を返す
    return finalResults;
  } catch (error) {
    console.error('楽天API検索エラー:', error);
    throw error;
  }
}

export async function saveSearchHistory(criteria: SearchCriteria): Promise<void> {
  if (!supabase) {
    console.warn('Supabaseが初期化されていないため、検索履歴を保存できません。');
    return;
  }

  // 現在のユーザーIDを取得
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    console.warn('ユーザーがログインしていないため、検索履歴を保存できません。');
    return;
  }

  const { error } = await supabase
    .from('search_history')
    .insert([{
      ...criteria,
      user_id: user.id,
    }]);

  if (error) {
    console.error('Error saving search history:', error);
  }
}

// 検索履歴を取得
export async function getSearchHistory(limit: number = 10): Promise<SearchHistory[]> {
  if (!supabase) {
    console.warn('Supabaseが初期化されていないため、検索履歴を取得できません。');
    return [];
  }

  // 現在のユーザーIDを取得
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from('search_history')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching search history:', error);
    return [];
  }

  return (data || []) as SearchHistory[];
}

// 購入履歴を保存（完全に非ブロッキング、エラーは無視）
let savePurchaseHistoryQueue: Set<string> = new Set();
let savePurchaseHistoryCallbacks: Set<number> = new Set(); // コールバックIDを追跡

// キューサイズの制限（メモリリークを防ぐ）
const MAX_QUEUE_SIZE = 100;

// 定期的にキューをクリア（メモリリークを防ぐ）
setInterval(() => {
  if (savePurchaseHistoryQueue.size > MAX_QUEUE_SIZE) {
    savePurchaseHistoryQueue.clear();
  }
  // 古いコールバックIDをクリア
  if (savePurchaseHistoryCallbacks.size > MAX_QUEUE_SIZE) {
    savePurchaseHistoryCallbacks.clear();
  }
}, 60000); // 1分ごとにチェック

// 購入履歴を保存する関数（完全に非同期、エラーは無視）
async function savePurchaseHistoryInternal(food: DogFood): Promise<void> {
  // 重複チェック：同じURLを短時間で複数回保存しない
  const url = food.item_url || '';
  if (!url || savePurchaseHistoryQueue.has(url)) {
    return;
  }

  if (!supabase) {
    return;
  }

  // 現在のユーザーIDを取得
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return;
  }

  // キューサイズチェック
  if (savePurchaseHistoryQueue.size >= MAX_QUEUE_SIZE) {
    // キューが満杯の場合は、最も古いエントリを削除
    const firstEntry = savePurchaseHistoryQueue.values().next().value;
    if (firstEntry) {
      savePurchaseHistoryQueue.delete(firstEntry);
    }
  }

  // キューに追加
  savePurchaseHistoryQueue.add(url);

  // 即座に非同期で実行（awaitしない、エラーは完全に無視）
  // ネットワークリクエストを最小限にするため、Fire-and-forget方式
  const insertPromise = supabase
    .from('purchase_history')
    .insert([{
      item_name: food.name,
      item_url: food.item_url,
      price: food.price || null,
      image_url: food.image_url || null,
      shop_name: food.shop_name || null,
      user_id: user.id,
    }]);

  // Promise.resolveでラップしてcatchを使えるようにする
  Promise.resolve(insertPromise)
    .then(() => {
      // 成功時も何もしない
    })
    .catch(() => {
      // エラーは完全に無視
    })
    .finally(() => {
      // 5秒後にキューから削除（タイムアウトを長めに設定）
      const timeoutId = window.setTimeout(() => {
        savePurchaseHistoryQueue.delete(url);
        savePurchaseHistoryCallbacks.delete(timeoutId);
      }, 5000);
      savePurchaseHistoryCallbacks.add(timeoutId);
    });
}

export function savePurchaseHistory(food: DogFood): void {
  // 完全に非ブロッキングで実行（Promiseを返さない）
  // デバウンス：短時間に複数回呼ばれないようにする
  const url = food.item_url || '';
  if (!url || savePurchaseHistoryQueue.has(url)) {
    return; // 既にキューにある場合は何もしない
  }

  // 最も軽量な方法で実行（setTimeoutのみを使用）
  // requestIdleCallbackやrequestAnimationFrameは使わない（キューが溜まる可能性があるため）
  const timeoutId = window.setTimeout(() => {
    savePurchaseHistoryInternal(food);
    savePurchaseHistoryCallbacks.delete(timeoutId);
  }, 100); // 100ms後に実行（クリックを全くブロックしない）

  savePurchaseHistoryCallbacks.add(timeoutId);

  // コールバックが多すぎる場合は、古いものをクリア
  if (savePurchaseHistoryCallbacks.size > MAX_QUEUE_SIZE) {
    const oldestId = savePurchaseHistoryCallbacks.values().next().value;
    if (oldestId) {
      clearTimeout(oldestId);
      savePurchaseHistoryCallbacks.delete(oldestId);
    }
  }
}

// 購入履歴を取得
export async function getPurchaseHistory(limit: number = 50): Promise<PurchaseHistory[]> {
  if (!supabase) {
    console.warn('Supabaseが初期化されていないため、購入履歴を取得できません。');
    return [];
  }

  // 現在のユーザーIDを取得
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from('purchase_history')
    .select('*')
    .eq('user_id', user.id)
    .order('purchased_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching purchase history:', error);
    return [];
  }

  return (data || []) as PurchaseHistory[];
}
