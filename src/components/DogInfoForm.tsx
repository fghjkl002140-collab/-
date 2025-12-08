import { useState, useEffect } from 'react';
import { Search, AlertCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import { SearchCriteria } from '../lib/supabase';

interface DogInfoFormProps {
  onSearch: (criteria: SearchCriteria) => void;
  isLoading: boolean;
  initialCriteria?: SearchCriteria | null;
}

type Step = 1 | 2 | 3 | 4 | 5;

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
  const [currentStep, setCurrentStep] = useState<Step>(1);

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
      setCurrentStep(1);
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

  // ステップ1の検証と次へ進む
  const handleStep1Next = () => {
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

    if (!foodType) {
      setValidationError('フードタイプを選択してください');
      return;
    }

    setCurrentStep(2);
  };

  // ステップ2の次へ進む
  const handleStep2Next = () => {
    setCurrentStep(3);
  };

  // ステップ3の次へ進む
  const handleStep3Next = () => {
    setCurrentStep(4);
  };

  // ステップ4の次へ進む
  const handleStep4Next = () => {
    setCurrentStep(5);
  };

  // 最終的な検索実行
  const handleFinalSubmit = () => {
    const ageInYears = parseFloat(age) || 0;
    const totalMonths = Math.round(ageInYears * 12);
    const weightKg = parseFloat(weight);

    setValidationError(null);

    if (totalMonths <= 0 || weightKg <= 0) {
      setValidationError('年齢と体重を正しく入力してください');
      setCurrentStep(1);
      return;
    }

    if (!breed) {
      setValidationError('犬種を選択してください');
      setCurrentStep(1);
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

  // ステップ戻る
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step);
      setValidationError(null);
    }
  };

  // ステップインジケーター
  const renderStepIndicator = () => {
    const maxSteps = 5;
    const steps = [
      { num: 1, label: '基本情報' },
      { num: 2, label: foodType === 'ドッグフード' ? '理由' : '系統' },
      { num: 3, label: 'アレルギー' },
      { num: 4, label: '病気・症状' },
      { num: 5, label: '無添加' },
    ];

    return (
      <div className="flex items-center justify-center gap-2 mb-8 overflow-x-auto pb-2">
        {steps.map((step, index) => (
          <div key={step.num} className="flex items-center flex-shrink-0">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                currentStep === step.num
                  ? 'bg-blue-500 text-white scale-110'
                  : currentStep > step.num
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {step.num}
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-8 md:w-12 h-1 mx-1 transition-all ${
                  currentStep > step.num ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        愛犬の情報を入力してください
      </h2>

      {renderStepIndicator()}

      {validationError && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start animate-pulse">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="ml-3 text-sm text-red-700">{validationError}</p>
        </div>
      )}

      <div className="space-y-6 min-h-[400px]">
        {/* ステップ1: 基本情報入力（年齢、体重、犬種、フードタイプ） */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              ステップ1: 愛犬の基本情報を入力してください
            </h3>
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-lg"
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
                  className={`flex-1 px-4 py-4 rounded-xl text-base font-semibold transition-all transform hover:scale-105 ${
                    foodType === 'ドッグフード'
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  🐕 ドッグフード
                </button>
                <button
                  type="button"
                  onClick={() => setFoodType('おやつ')}
                  className={`flex-1 px-4 py-4 rounded-xl text-base font-semibold transition-all transform hover:scale-105 ${
                    foodType === 'おやつ'
                      ? 'bg-orange-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  🦴 おやつ
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStep1Next}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-lg font-semibold text-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              次へ進む
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* ステップ2: 理由またはおやつの系統 */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              ステップ2: {foodType === 'ドッグフード' ? 'フードを食べない理由' : 'おやつの系統'}を選択してください
            </h3>
            <p className="text-center text-gray-600 mb-4">
              複数選択できます（該当するものがなければスキップできます）
            </p>
            {foodType === 'ドッグフード' ? (
              <div className="grid grid-cols-2 gap-3">
                {REASON_OPTIONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => handleReasonToggle(reason)}
                    className={`px-4 py-4 rounded-xl text-base font-medium transition-all transform hover:scale-105 ${
                      selectedReasons.includes(reason)
                        ? 'bg-blue-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {SNACK_TYPE_OPTIONS.map((snackType) => (
                  <button
                    key={snackType}
                    type="button"
                    onClick={() => handleSnackTypeToggle(snackType)}
                    className={`px-4 py-4 rounded-xl text-base font-medium transition-all transform hover:scale-105 ${
                      selectedSnackTypes.includes(snackType)
                        ? 'bg-orange-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {snackType}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 text-gray-600 py-3 rounded-lg font-medium hover:text-gray-800 transition-colors flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50"
              >
                <ChevronLeft className="w-5 h-5" />
                戻る
              </button>
              <button
                type="button"
                onClick={handleStep2Next}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                次へ進む
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ステップ3: アレルギー */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              ステップ3: アレルギーを選択してください
            </h3>
            <p className="text-center text-gray-600 mb-4">
              該当するアレルギーがあれば選択してください（複数選択可、該当しなければスキップできます）
            </p>
            <div className="grid grid-cols-3 gap-3">
              {ALLERGY_OPTIONS.map((allergy) => (
                <button
                  key={allergy}
                  type="button"
                  onClick={() => handleAllergyToggle(allergy)}
                  className={`px-4 py-4 rounded-xl text-base font-medium transition-all transform hover:scale-105 ${
                    selectedAllergies.includes(allergy)
                      ? 'bg-red-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {allergy}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 text-gray-600 py-3 rounded-lg font-medium hover:text-gray-800 transition-colors flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50"
              >
                <ChevronLeft className="w-5 h-5" />
                戻る
              </button>
              <button
                type="button"
                onClick={handleStep3Next}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                次へ進む
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ステップ4: 病気・症状 */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              ステップ4: 病気・症状を選択してください
            </h3>
            <p className="text-center text-gray-600 mb-4">
              該当する病気や症状があれば選択してください（複数選択可、該当しなければスキップできます）
            </p>
            <div className="grid grid-cols-3 gap-3">
              {DISEASE_OPTIONS.map((disease) => (
                <button
                  key={disease}
                  type="button"
                  onClick={() => handleDiseaseToggle(disease)}
                  className={`px-4 py-4 rounded-xl text-base font-medium transition-all transform hover:scale-105 ${
                    selectedDiseases.includes(disease)
                      ? 'bg-purple-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {disease}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 text-gray-600 py-3 rounded-lg font-medium hover:text-gray-800 transition-colors flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50"
              >
                <ChevronLeft className="w-5 h-5" />
                戻る
              </button>
              <button
                type="button"
                onClick={handleStep4Next}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                次へ進む
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ステップ5: 無添加の指定 */}
        {currentStep === 5 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              ステップ5: 無添加の指定
            </h3>
            <p className="text-center text-gray-600 mb-6">
              無添加のフードを希望しますか？
            </p>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setAdditiveFree('無添加')}
                className={`flex-1 px-6 py-8 rounded-2xl text-lg font-semibold transition-all transform hover:scale-105 shadow-lg hover:shadow-xl ${
                  additiveFree === '無添加'
                    ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-white ring-4 ring-amber-300'
                    : 'bg-gradient-to-br from-amber-400 to-amber-500 text-white hover:from-amber-500 hover:to-amber-600'
                }`}
              >
                ✅<br />無添加を希望
              </button>
              <button
                type="button"
                onClick={() => setAdditiveFree('指定なし')}
                className={`flex-1 px-6 py-8 rounded-2xl text-lg font-semibold transition-all transform hover:scale-105 shadow-lg hover:shadow-xl ${
                  additiveFree === '指定なし'
                    ? 'bg-gradient-to-br from-gray-500 to-gray-600 text-white ring-4 ring-gray-300'
                    : 'bg-gradient-to-br from-gray-400 to-gray-500 text-white hover:from-gray-500 hover:to-gray-600'
                }`}
              >
                ⭕<br />指定なし
              </button>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 text-gray-600 py-3 rounded-lg font-medium hover:text-gray-800 transition-colors flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50"
              >
                <ChevronLeft className="w-5 h-5" />
                戻る
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={isLoading || !additiveFree}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-green-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Search className="w-5 h-5" />
                {isLoading ? '検索中...' : '検索する'}
              </button>
            </div>
            {isLoading && (
              <div className="text-center py-4">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <p className="mt-2 text-gray-600">検索中...</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
