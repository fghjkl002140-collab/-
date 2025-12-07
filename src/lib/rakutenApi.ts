// 楽天市場APIの型定義
export interface RakutenItem {
  itemName: string;
  itemPrice: number;
  itemUrl?: string; // APIレスポンスでは存在しない場合がある
  itemCode: string;
  shopName: string;
  shopUrl?: string; // APIレスポンスでは存在しない場合がある
  imageUrl?: string; // APIレスポンスでは存在しない場合がある
  mediumImageUrls?: Array<{ imageUrl: string }>;
  itemCaption?: string;
  reviewAverage?: number;
  reviewCount?: number;
  availability?: number; // 1: 在庫あり, 0: 在庫なし
}

export interface RakutenApiResponse {
  Items?: Array<{
    Item: RakutenItem;
  }>;
  pageCount?: number;
  page?: number;
  first?: number;
  last?: number;
  hits?: number;
  carrier?: number;
  count?: number;
  error?: {
    errorMessage?: string;
    errorCode?: string;
  };
}

// 楽天市場APIでドッグフードを検索
export async function searchRakutenDogFoods(
  keyword: string,
  options?: {
    minPrice?: number;
    maxPrice?: number;
    hits?: number;
    page?: number;
    sort?: string;
  }
): Promise<RakutenItem[]> {
  // 環境変数からアプリケーションIDを取得
  let applicationId = import.meta.env.VITE_RAKUTEN_APPLICATION_ID;

  // デバッグ用：環境変数の確認（本番環境では削除推奨）
  if (import.meta.env.DEV) {
    console.log('環境変数確認:', {
      hasApplicationId: !!applicationId,
      applicationIdRaw: applicationId,
      applicationIdLength: applicationId?.length || 0,
      applicationIdPrefix: applicationId?.substring(0, 4) || 'なし',
      allEnvVars: Object.keys(import.meta.env).filter(k => k.includes('RAKUTEN'))
    });
  }

  if (!applicationId) {
    throw new Error(
      '楽天APIのアプリケーションIDが設定されていません。\n\n' +
      '【設定方法】\n' +
      '1. プロジェクトルートに`.env`ファイルを作成\n' +
      '2. 以下の行を追加：\n' +
      '   VITE_RAKUTEN_APPLICATION_ID=あなたのアプリケーションID\n' +
      '3. 開発サーバーを再起動\n\n' +
      '【アプリケーションIDの取得方法】\n' +
      'https://webservice.rakuten.co.jp/app/create にアクセスして取得してください。'
    );
  }

  // アプリケーションIDをトリム（前後の空白を削除）
  const trimmedApplicationId = applicationId.trim();
  
  // 空文字列チェック
  if (trimmedApplicationId === '') {
    throw new Error('アプリケーションIDが空です。.envファイルを確認してください。');
  }
  
  // アプリケーションIDの形式チェック（楽天APIのアプリケーションIDは数字のみ、または32文字の16進数）
  // 新しい形式: 19桁の数字（例: 1006267262786858605）
  // 古い形式: 32文字の16進数（例: e06e2a5afcf14b52139c1fb6c58e9dbc）
  const isValidFormat = /^[0-9]{10,20}$/.test(trimmedApplicationId) || /^[a-f0-9]{32}$/i.test(trimmedApplicationId);
  if (!isValidFormat) {
    console.warn(`アプリケーションIDの形式が正しくない可能性があります: ${trimmedApplicationId.length}文字`);
  }

  // 楽天市場APIのエンドポイント
  const baseUrl = 'https://app.rakuten.co.jp/services/api/IchibaItem/Search/20170706';
  
  // キーワードが空の場合はエラー
  if (!keyword || keyword.trim() === '') {
    throw new Error('検索キーワードが空です');
  }

  // 楽天APIのパラメータを構築（最小限の必須パラメータのみ）
  // 注意: applicationIdは必須パラメータで、正しい形式である必要がある
  const params = new URLSearchParams();
  
  // アプリケーションIDをトリムして使用（必須）
  params.append('applicationId', trimmedApplicationId);
  
  // format: json形式を指定（必須）
  params.append('format', 'json');
  
  // keyword: 検索キーワード（必須、URLエンコードはURLSearchParamsが自動的に行う）
  const trimmedKeyword = keyword.trim();
  if (trimmedKeyword.length === 0) {
    throw new Error('検索キーワードが空です');
  }
  if (trimmedKeyword.length > 100) {
    // キーワードが長すぎる場合は切り詰める
    params.append('keyword', trimmedKeyword.substring(0, 100));
    console.warn('検索キーワードが100文字を超えているため、切り詰めました');
  } else {
    params.append('keyword', trimmedKeyword);
  }
  
  // アフィリエイトID（オプション）- 環境変数から取得
  // アフィリエイトIDを指定すると、商品URLが自動的にアフィリエイトリンクになります
  const affiliateId = import.meta.env.VITE_RAKUTEN_AFFILIATE_ID;
  
  // デバッグ用：アフィリエイトIDの確認
  if (import.meta.env.DEV) {
    console.log('アフィリエイトID確認:', {
      hasAffiliateId: !!affiliateId,
      affiliateIdRaw: affiliateId,
      affiliateIdLength: affiliateId?.length || 0
    });
  }
  
  // アフィリエイトIDが設定されている場合のみ追加
  // 注意: アフィリエイトIDの形式は "4e27c4bf.641b0966.4e27c4c0.a0c480d6" のような形式
  if (affiliateId && affiliateId.trim() && affiliateId.trim() !== '') {
    const trimmedAffiliateId = affiliateId.trim();
    // アフィリエイトIDの形式チェック（ドットで区切られた4つの部分）
    if (trimmedAffiliateId.includes('.')) {
      params.append('affiliateId', trimmedAffiliateId);
    } else {
      console.warn('アフィリエイトIDの形式が正しくない可能性があります:', trimmedAffiliateId);
    }
  }
  
  // hitsとpageは必須ではないが、指定する場合は正しい値を設定
  // hits: 1-30が推奨、最大100まで（楽天APIの仕様）
  if (options?.hits) {
    const hitsValue = Math.max(1, Math.min(100, Math.floor(options.hits))); // 1-100の範囲に制限
    if (hitsValue > 0) {
      params.append('hits', String(hitsValue));
    }
  }
  
  // page: 1から始まる（楽天APIの仕様）
  if (options?.page) {
    const pageValue = Math.max(1, Math.floor(options.page)); // 1以上に制限
    params.append('page', String(pageValue));
  }

  // sortパラメータ（楽天APIの有効な値のみ）
  if (options?.sort) {
    const validSortValues = [
      '+itemPrice',      // 価格の安い順
      '-itemPrice',      // 価格の高い順
      '+updateTimestamp', // 更新日時の古い順
      '-updateTimestamp', // 更新日時の新しい順
      'standard',        // 標準（関連度順）
      'reviewCount',     // レビュー件数の多い順
      '-reviewCount',    // レビュー件数の少ない順
      '+affiliateRate',  // アフィリエイト率の低い順
      '-affiliateRate', // アフィリエイト率の高い順
    ];
    if (validSortValues.includes(options.sort)) {
      params.append('sort', options.sort);
    }
  }

  // genreIdはオプション（指定しない方が安全）
  // genreId: '100227', // ペット・ペットグッズ

  // minPrice: 最小価格（数値のみ、0以上）
  if (options?.minPrice !== undefined && options.minPrice !== null) {
    const minPriceValue = Math.max(0, Math.floor(options.minPrice));
    params.append('minPrice', String(minPriceValue));
  }

  // maxPrice: 最大価格（数値のみ、minPriceより大きい値）
  if (options?.maxPrice !== undefined && options.maxPrice !== null) {
    const maxPriceValue = Math.max(0, Math.floor(options.maxPrice));
    if (!options?.minPrice || maxPriceValue >= options.minPrice) {
      params.append('maxPrice', String(maxPriceValue));
    }
  }

  try {
    // URLを構築（URLSearchParamsが自動的にエンコードする）
    const url = `${baseUrl}?${params.toString()}`;
    
    // デバッグ用ログ（開発環境のみ）
    if (import.meta.env.DEV) {
      const debugUrl = url.replace(trimmedApplicationId, '***');
      const paramEntries = Object.fromEntries(params.entries());
      console.log('=== 楽天APIリクエスト情報 ===');
      console.log('リクエストURL:', debugUrl);
      console.log('アプリケーションID:', {
        prefix: trimmedApplicationId.substring(0, 8) + '...',
        length: trimmedApplicationId.length,
        format: /^[0-9]{10,20}$/.test(trimmedApplicationId) ? '正しい形式（数字）' : /^[a-f0-9]{32}$/i.test(trimmedApplicationId) ? '正しい形式（32文字の16進数）' : '形式が不正',
        isValid: isValidFormat
      });
      const trimmedAffiliateId = affiliateId?.trim();
      if (trimmedAffiliateId && trimmedAffiliateId !== '') {
        console.log('アフィリエイトID:', {
          prefix: trimmedAffiliateId.substring(0, 12) + '...',
          length: trimmedAffiliateId.length,
          inParams: params.has('affiliateId')
        });
      } else {
        console.log('アフィリエイトID: 未設定（商品URLはアフィリエイトリンクになりません）');
      }
      console.log('検索キーワード:', trimmedKeyword);
      console.log('パラメータ:', {
        applicationId: '***',
        format: paramEntries.format,
        keyword: paramEntries.keyword,
        hits: paramEntries.hits || '未設定',
        page: paramEntries.page || '未設定',
        sort: paramEntries.sort || '未設定',
        minPrice: paramEntries.minPrice || '未設定',
        maxPrice: paramEntries.maxPrice || '未設定',
        affiliateId: paramEntries.affiliateId ? '設定済み' : '未設定'
      });
      console.log('===========================');
    }
    
    // fetchリクエスト（CORS対応）
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (!response.ok) {
      let errorText = '';
      let errorJson: any = null;
      try {
        errorText = await response.text();
        console.error('楽天API HTTPエラー:', response.status, errorText);
        // JSONレスポンスの場合、パースを試みる
        errorJson = JSON.parse(errorText);
      } catch (parseError) {
        // パースに失敗した場合はテキストのまま
      }

      // エラーメッセージを構築
      let errorMessage = `楽天APIエラー: ${response.status}`;
      let detailedMessage = '';
      
      if (errorJson) {
        if (errorJson.error) {
          const errorDesc = errorJson.error.error_description || errorJson.error.errorMessage || errorJson.error.errorCode;
          errorMessage = `楽天APIエラー: ${errorDesc || 'リクエストパラメータが不正です'}`;
          
          // アプリケーションIDが無効な場合の特別なメッセージ
          if (errorDesc && (errorDesc.includes('applicationId') || errorDesc.includes('specify valid'))) {
            detailedMessage = '\n\n⚠️ アプリケーションIDが無効です。\n\n';
            detailedMessage += '【確認手順】\n';
            detailedMessage += '1. 楽天ウェブサービスにログイン: https://webservice.rakuten.co.jp/\n';
            detailedMessage += '2. 「アプリ管理」からアプリケーションIDを確認\n';
            detailedMessage += '3. アプリケーションが「有効」になっているか確認\n';
            detailedMessage += '4. .envファイルのVITE_RAKUTEN_APPLICATION_IDを正しい値に更新\n';
            detailedMessage += '5. 開発サーバーを完全に再起動（停止→起動）\n\n';
            detailedMessage += `現在のアプリケーションID: ${trimmedApplicationId.substring(0, 8)}...（長さ: ${trimmedApplicationId.length}文字）`;
          } else if (errorDesc && (errorDesc.includes('パラメータ') || errorDesc.includes('parameter') || errorDesc.includes('invalid'))) {
            // パラメーターが不正な場合の詳細メッセージ
            detailedMessage = '\n\n⚠️ リクエストパラメータが不正です。\n\n';
            detailedMessage += '【送信されたパラメータ】\n';
            const paramEntries = Object.fromEntries(params.entries());
            detailedMessage += `- applicationId: ${trimmedApplicationId.substring(0, 8)}...\n`;
            detailedMessage += `- format: ${paramEntries.format}\n`;
            detailedMessage += `- keyword: ${paramEntries.keyword}\n`;
            if (paramEntries.hits) detailedMessage += `- hits: ${paramEntries.hits}\n`;
            if (paramEntries.page) detailedMessage += `- page: ${paramEntries.page}\n`;
            if (paramEntries.sort) detailedMessage += `- sort: ${paramEntries.sort}\n`;
            if (paramEntries.minPrice) detailedMessage += `- minPrice: ${paramEntries.minPrice}\n`;
            if (paramEntries.maxPrice) detailedMessage += `- maxPrice: ${paramEntries.maxPrice}\n`;
            if (paramEntries.affiliateId) detailedMessage += `- affiliateId: ${paramEntries.affiliateId.substring(0, 12)}...\n`;
            detailedMessage += '\n【確認事項】\n';
            detailedMessage += '1. アプリケーションIDが正しいか確認\n';
            detailedMessage += '2. パラメータの値が有効な範囲内か確認（hits: 1-100, page: 1以上）\n';
            detailedMessage += '3. キーワードが空でないか確認\n';
          }
        } else if (errorJson.error_description) {
          errorMessage = `楽天APIエラー: ${errorJson.error_description}`;
          if (errorJson.error_description.includes('applicationId')) {
            detailedMessage = '\n\nアプリケーションIDが無効です。楽天ウェブサービスで有効なIDを取得してください。';
          } else if (errorJson.error_description.includes('パラメータ') || errorJson.error_description.includes('parameter')) {
            detailedMessage = '\n\nリクエストパラメータが不正です。パラメータの値を確認してください。';
          }
        }
      } else if (errorText) {
        errorMessage += ` - ${errorText}`;
      }
      
      throw new Error(errorMessage + detailedMessage);
    }

    const data: RakutenApiResponse = await response.json();

    // エラーレスポンスのチェック
    if (data.error) {
      console.error('楽天APIエラーレスポンス:', data.error);
      const errorMsg = data.error.errorMessage || data.error.errorCode || '不明なエラー';
      let detailedError = `楽天APIエラー: ${errorMsg}`;
      
      // パラメーター関連のエラーの場合、詳細情報を追加
      if (errorMsg.includes('パラメータ') || errorMsg.includes('parameter') || errorMsg.includes('invalid')) {
        detailedError += '\n\n【送信されたパラメータ】\n';
        const paramEntries = Object.fromEntries(params.entries());
        detailedError += `- applicationId: ${trimmedApplicationId.substring(0, 8)}...\n`;
        detailedError += `- format: ${paramEntries.format}\n`;
        detailedError += `- keyword: ${paramEntries.keyword}\n`;
        if (paramEntries.hits) detailedError += `- hits: ${paramEntries.hits}\n`;
        if (paramEntries.page) detailedError += `- page: ${paramEntries.page}\n`;
        if (paramEntries.sort) detailedError += `- sort: ${paramEntries.sort}\n`;
        if (paramEntries.minPrice) detailedError += `- minPrice: ${paramEntries.minPrice}\n`;
        if (paramEntries.maxPrice) detailedError += `- maxPrice: ${paramEntries.maxPrice}\n`;
      }
      
      throw new Error(detailedError);
    }

    if (!data.Items || data.Items.length === 0) {
      console.log('楽天API: 検索結果が0件でした');
      return [];
    }

    console.log(`楽天API: ${data.Items.length}件の商品が見つかりました`);

    // 必須フィールドがある商品のみを返す
    // 注意: availabilityが0（在庫なし）でも表示する（availabilityがundefinedの場合は表示）
    const items = data.Items
      .map(item => item.Item)
      .filter(item => {
        // 必須フィールドのチェック
        if (!item.itemName || !item.itemCode) {
          console.warn('必須フィールドが不足しているアイテムをスキップ:', {
            itemName: item.itemName,
            itemCode: item.itemCode
          });
          return false;
        }
        // availabilityが明示的に0（在庫なし）の場合は除外
        // availabilityがundefinedまたは1の場合は表示
        if (item.availability === 0) {
          console.log('在庫なしの商品をスキップ:', item.itemName);
          return false;
        }
        return true;
      });

    console.log(`楽天API: フィルタリング後、${items.length}件の商品を返します`);

    // itemUrlが正しい形式か確認し、必要に応じて修正
    return items.map(item => {
      // itemUrlが空、undefined、または無効な場合、shopUrlとitemCodeから構築
      const currentUrl = item.itemUrl?.trim();
      if (!currentUrl || !currentUrl.startsWith('http')) {
        // shopUrlから店舗コードを抽出
        const shopMatch = item.shopUrl?.match(/rakuten\.co\.jp\/([^\/]+)/);
        if (shopMatch && item.itemCode) {
          item.itemUrl = `https://item.rakuten.co.jp/${shopMatch[1]}/${item.itemCode}/`;
        } else if (item.itemCode) {
          // shopUrlが無い場合、itemCodeのみでURLを生成（一般的な形式）
          item.itemUrl = `https://item.rakuten.co.jp/${item.itemCode}/`;
        } else {
          // itemCodeも無い場合、空文字列を設定（後でエラーハンドリング）
          item.itemUrl = '';
        }
      }
      // itemUrlが確実に設定されていることを確認
      if (!item.itemUrl || item.itemUrl.trim() === '') {
        console.warn('itemUrlが生成できませんでした:', {
          itemCode: item.itemCode,
          shopUrl: item.shopUrl,
          itemName: item.itemName
        });
      }
      return item;
    });
  } catch (error) {
    console.error('楽天API検索エラー:', error);
    throw error;
  }
}

// 検索条件に基づいてキーワードを生成
export function generateSearchKeyword(criteria: {
  dog_breed: string;
  food_type: 'ドッグフード' | 'おやつ';
  reasons: string[];
  snack_types: string[];
  allergies: string[];
  diseases: string[];
  additive_free: '無添加' | '指定なし' | null;
}): string {
  // 基本キーワードはフードタイプに応じて設定
  let keyword = criteria.food_type === 'おやつ' ? 'おやつ' : 'ドッグフード';

  // 犬種は検索キーワードに含めない（検索結果が少なくなる可能性があるため）
  // 代わりに、後でスコアリングで優先度を上げる

  // 理由に基づくキーワード（より一般的なキーワードに変換）
  const reasonKeywords: Record<string, string> = {
    '食欲不振': '', // キーワードに含めない（検索結果が少なくなる）
    '偏食': '', // キーワードに含めない
    '歯や口の問題': 'シニア 柔らかい', // より一般的なキーワード
    '消化不良': '消化', // 消化に良い
    '味に飽きた': '', // キーワードに含めない
    'フードが硬い': '柔らかい', // 柔らかいフード
    'においが気に入らない': '', // キーワードに含めない
    'ストレス': '', // キーワードに含めない
  };

  const relevantReasons = criteria.reasons
    .map(reason => reasonKeywords[reason])
    .filter(Boolean) // 空文字列を除外
    .slice(0, 1); // 最大1つまで（検索結果を増やすため）

  if (relevantReasons.length > 0) {
    keyword += ` ${relevantReasons.join(' ')}`;
  }

  // 病気に基づくキーワード（療法食や特別なフード）
  const diseaseKeywords: Record<string, string> = {
    '腎臓病': '腎臓 療法食',
    '心臓病': '心臓 療法食',
    '糖尿病': '糖尿病 療法食',
    '肝臓病': '肝臓 療法食',
    '膵炎': '膵炎 低脂肪',
    'アレルギー性皮膚炎': 'アレルギー対応',
    '関節炎': '関節 グルコサミン',
    '尿路結石': '尿路 療法食',
    '肥満': '低カロリー ダイエット',
    '下痢・軟便': '消化 胃腸',
    '便秘': '消化 食物繊維',
    'その他': '',
  };

  const relevantDiseases = criteria.diseases
    .map(disease => diseaseKeywords[disease])
    .filter(Boolean) // 空文字列を除外
    .slice(0, 1); // 最大1つまで（検索結果を増やすため）

  if (relevantDiseases.length > 0) {
    keyword += ` ${relevantDiseases.join(' ')}`;
  }

  // おやつの系統（おやつ選択時のみ）
  if (criteria.food_type === 'おやつ' && criteria.snack_types.length > 0) {
    const snackTypeKeywords: Record<string, string> = {
      'ビスケット': 'ビスケット',
      'ささみ': 'ささみ',
      'ジャーキー': 'ジャーキー',
      'クッキー': 'クッキー',
      'チーズ': 'チーズ',
      'ガム': 'ガム',
      '骨': '骨',
      'デンタル': 'デンタル',
      'その他': '',
    };
    
    const relevantSnackTypes = criteria.snack_types
      .map(type => snackTypeKeywords[type])
      .filter(Boolean)
      .slice(0, 1); // 最大1つまで（検索結果を増やすため）

    if (relevantSnackTypes.length > 0) {
      keyword += ` ${relevantSnackTypes.join(' ')}`;
    }
  }

  // 無添加の指定
  if (criteria.additive_free === '無添加') {
    keyword += ' 無添加';
  }

  // アレルギー対応のキーワードは含めない（検索結果が少なくなる可能性があるため）
  // 代わりに、後でスコアリングで優先度を上げる

  const finalKeyword = keyword.trim();
  console.log('生成された検索キーワード:', finalKeyword);
  return finalKeyword;
}

