import { useState, useEffect } from 'react';
import { Search, AlertCircle } from 'lucide-react';
import { SearchCriteria } from '../lib/supabase';

interface DogInfoFormProps {
  onSearch: (criteria: SearchCriteria) => void;
  isLoading: boolean;
  initialCriteria?: SearchCriteria | null;
}

const REASON_OPTIONS = [
  '食欲不振',
  '偏食',
  '歯や口の問題',
  '消化不良',
  '味に飽きた',
  'フードが硬い',
  'においが気に入らない',
  'ストレス',
];

const BREED_OPTIONS = [
  'トイプードル',
  'チワワ',
  '柴犬',
  'ミニチュアダックスフンド',
  'ポメラニアン',
  'ヨークシャーテリア',
  'フレンチブルドッグ',
  'シーズー',
  'ゴールデンレトリバー',
  'ラブラドールレトリバー',
  'ミニチュアシュナウザー',
  'パグ',
  'コーギー',
  'マルチーズ',
  'ミックス',
  'その他',
];

const ALLERGY_OPTIONS = [
  '鶏肉',
  '牛肉',
  '豚肉',
  '小麦',
  'とうもろこし',
  '大豆',
  '乳製品',
  '卵',
  '魚',
];

const DISEASE_OPTIONS = [
  '腎臓病',
  '心臓病',
  '糖尿病',
  '肝臓病',
  '膵炎',
  'アレルギー性皮膚炎',
  '関節炎',
  '尿路結石',
  '肥満',
  '下痢・軟便',
  '便秘',
  'その他',
];

const SNACK_TYPE_OPTIONS = [
  'ビスケット',
  'ささみ',
  'ジャーキー',
  'クッキー',
  'チーズ',
  'ガム',
  '骨',
  'デンタル',
  'その他',
];

const STORAGE_KEY = 'dog_info_form';

export default function DogInfoForm({ onSearch, isLoading, initialCriteria }: DogInfoFormProps) {
  // localStorageから値を読み込む
  const loadFromStorage = (): { age: string; breed: string; weight: string } => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.warn('Failed to load form data from localStorage:', error);
    }
    return { age: '', breed: '', weight: '' };
  };

  const storedData = loadFromStorage();
  const [age, setAge] = useState<string>(storedData.age);
  const [breed, setBreed] = useState<string>(storedData.breed);
  const [weight, setWeight] = useState<string>(storedData.weight);
  const [foodType, setFoodType] = useState<'ドッグフード' | 'おやつ'>('ドッグフード');
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [selectedSnackTypes, setSelectedSnackTypes] = useState<string[]>([]);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  const [selectedDiseases, setSelectedDiseases] = useState<string[]>([]);
  const [additiveFree, setAdditiveFree] = useState<'無添加' | '指定なし' | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // localStorageに値を保存
  const saveToStorage = (age: string, breed: string, weight: string) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ age, breed, weight }));
    } catch (error) {
      console.warn('Failed to save form data to localStorage:', error);
    }
  };

  // 年齢、犬種、体重が変更されたら保存
  useEffect(() => {
    if (age || breed || weight) {
      saveToStorage(age, breed, weight);
    }
  }, [age, breed, weight]);

  // 初期値が設定された場合、フォームに反映
  useEffect(() => {
    if (initialCriteria) {
      setAge(String(initialCriteria.dog_age_months / 12));
      setBreed(initialCriteria.dog_breed);
      setWeight(String(initialCriteria.dog_weight_kg));
      setFoodType(initialCriteria.food_type);
      setSelectedReasons(initialCriteria.reasons || []);
      setSelectedSnackTypes(initialCriteria.snack_types || []);
      setSelectedAllergies(initialCriteria.allergies || []);
      setSelectedDiseases(initialCriteria.diseases || []);
      setAdditiveFree(initialCriteria.additive_free || null);
    }
  }, [initialCriteria]);

  const handleReasonToggle = (reason: string) => {
    setSelectedReasons(prev =>
      prev.includes(reason)
        ? prev.filter(r => r !== reason)
        : [...prev, reason]
    );
  };

  const handleAllergyToggle = (allergy: string) => {
    setSelectedAllergies(prev =>
      prev.includes(allergy)
        ? prev.filter(a => a !== allergy)
        : [...prev, allergy]
    );
  };

  const handleDiseaseToggle = (disease: string) => {
    setSelectedDiseases(prev =>
      prev.includes(disease)
        ? prev.filter(d => d !== disease)
        : [...prev, disease]
    );
  };

  const handleSnackTypeToggle = (snackType: string) => {
    setSelectedSnackTypes(prev =>
      prev.includes(snackType)
        ? prev.filter(s => s !== snackType)
        : [...prev, snackType]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const ageInYears = parseFloat(age) || 0;
    const totalMonths = Math.round(ageInYears * 12);
    const weightKg = parseFloat(weight);

    setValidationError(null);

    if (totalMonths <= 0 || weightKg <= 0) {
      setValidationError('年齢と体重を正しく入力してください');
      return;
    }

    if (!breed) {
      setValidationError('犬種を選択してください');
      return;
    }

    onSearch({
      dog_age_months: totalMonths,
      dog_breed: breed,
      dog_weight_kg: weightKg,
      food_type: foodType,
      reasons: selectedReasons,
      snack_types: selectedSnackTypes,
      allergies: selectedAllergies,
      diseases: selectedDiseases,
      additive_free: additiveFree,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">愛犬の情報を入力してください</h2>

      {validationError && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="ml-3 text-sm text-red-700">{validationError}</p>
        </div>
      )}

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              年齢（歳）
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="例: 3"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              体重（kg）
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="例: 15.5"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            犬種
          </label>
          <select
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            required
          >
            <option value="">選択してください</option>
            {BREED_OPTIONS.map((breedOption) => (
              <option key={breedOption} value={breedOption}>
                {breedOption}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            フードタイプ
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setFoodType('ドッグフード')}
              className={`flex-1 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                foodType === 'ドッグフード'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              aria-pressed={foodType === 'ドッグフード'}
            >
              ドッグフード
            </button>
            <button
              type="button"
              onClick={() => setFoodType('おやつ')}
              className={`flex-1 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                foodType === 'おやつ'
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              aria-pressed={foodType === 'おやつ'}
            >
              おやつ
            </button>
          </div>
        </div>

        {foodType === 'ドッグフード' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              フードを食べない理由（複数選択可）
            </label>
            <div className="grid grid-cols-2 gap-2">
              {REASON_OPTIONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => handleReasonToggle(reason)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedReasons.includes(reason)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  aria-pressed={selectedReasons.includes(reason)}
                  aria-label={`${reason}を${selectedReasons.includes(reason) ? '選択解除' : '選択'}`}
                >
                  {reason}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              おやつの系統（複数選択可）
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SNACK_TYPE_OPTIONS.map((snackType) => (
                <button
                  key={snackType}
                  type="button"
                  onClick={() => handleSnackTypeToggle(snackType)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedSnackTypes.includes(snackType)
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  aria-pressed={selectedSnackTypes.includes(snackType)}
                  aria-label={`${snackType}を${selectedSnackTypes.includes(snackType) ? '選択解除' : '選択'}`}
                >
                  {snackType}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            アレルギー（複数選択可）
          </label>
          <div className="grid grid-cols-3 gap-2">
            {ALLERGY_OPTIONS.map((allergy) => (
              <button
                key={allergy}
                type="button"
                onClick={() => handleAllergyToggle(allergy)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedAllergies.includes(allergy)
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                aria-pressed={selectedAllergies.includes(allergy)}
                aria-label={`${allergy}アレルギーを${selectedAllergies.includes(allergy) ? '選択解除' : '選択'}`}
              >
                {allergy}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            病気・症状（複数選択可）
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DISEASE_OPTIONS.map((disease) => (
              <button
                key={disease}
                type="button"
                onClick={() => handleDiseaseToggle(disease)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedDiseases.includes(disease)
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                aria-pressed={selectedDiseases.includes(disease)}
                aria-label={`${disease}を${selectedDiseases.includes(disease) ? '選択解除' : '選択'}`}
              >
                {disease}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            無添加の指定
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setAdditiveFree('無添加')}
              className={`flex-1 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                additiveFree === '無添加'
                  ? 'bg-amber-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              aria-pressed={additiveFree === '無添加'}
            >
              無添加
            </button>
            <button
              type="button"
              onClick={() => setAdditiveFree('指定なし')}
              className={`flex-1 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                additiveFree === '指定なし'
                  ? 'bg-gray-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              aria-pressed={additiveFree === '指定なし'}
            >
              指定なし
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            ※ 無添加を選択すると、無添加のドッグフードを優先的に表示します
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-lg font-semibold text-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Search className="w-5 h-5" />
          {isLoading ? '検索中...' : 'おすすめのフードを検索'}
        </button>
      </div>
    </form>
  );
}
