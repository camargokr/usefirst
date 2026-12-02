import { useEffect, useState } from 'react';
import {
  parseIngredientInput,
  getReferenceDate,
  getDaysLeft,
  getDaysLeftText,
  classifyExpiry,
  compareIngredients,
  updateIngredientAt,
  removeIngredientAt,
  STATUS_LABELS,
  type Ingredient,
  type IngredientError,
  type ExpiryStatus,
} from '@/lib/ingredients';
import { NO_RECIPE_MESSAGE, recommendRecipes } from '@/lib/recipes';
import { SAFETY_DISCLAIMER } from '@/lib/messages';
import { countIngredientsByStatus, getObjectParticle, QUICK_ADD_INGREDIENTS, selectHeroIngredient } from '@/lib/dashboard';

const BADGE_STYLES: Record<ExpiryStatus, string> = {
  'use-now': 'bg-orange-100 text-orange-800',
  high: 'bg-yellow-100 text-yellow-800',
  later: 'bg-emerald-100 text-emerald-700',
  past: 'bg-neutral-200 text-neutral-500',
};

const ERROR_MESSAGES: Record<IngredientError, string> = {
  both: '재료명과 소비기한을 모두 입력해 주세요.',
  name: '재료명을 입력해 주세요.',
  date: '올바른 소비기한을 선택해 주세요.',
};

const STORAGE_KEY = 'usefirst.ingredients';

function loadIngredients(): Ingredient[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) =>
        item && typeof item === 'object' && typeof (item as Ingredient).name === 'string' && typeof (item as Ingredient).expiresOn === 'string'
          ? { name: (item as Ingredient).name, expiresOn: (item as Ingredient).expiresOn }
          : null,
      )
      .filter((item): item is Ingredient => item !== null);
  } catch {
    return [];
  }
}

function App() {
  const [name, setName] = useState('');
  const [expiresOn, setExpiresOn] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>(() => loadIngredients());
  const [error, setError] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [referenceDate] = useState<string>(() => getReferenceDate());
  const recommendedRecipes = recommendRecipes(ingredients, referenceDate);
  const statusCounts = countIngredientsByStatus(ingredients, referenceDate);
  const heroIngredient = selectHeroIngredient(ingredients, referenceDate);
  const heroRecipe = heroIngredient
    ? recommendedRecipes.find((recipe) => recipe.requiredIngredients.includes(heroIngredient.name))
    : undefined;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ingredients));
  }, [ingredients]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (editingIndex !== null) {
      const result = updateIngredientAt(ingredients, editingIndex, name, expiresOn);
      if (!result.ok) {
        setError(ERROR_MESSAGES[result.error]);
        return;
      }
      setIngredients(result.ingredients);
      setEditingIndex(null);
      setName('');
      setExpiresOn('');
      setError(null);
      return;
    }

    const result = parseIngredientInput(name, expiresOn);
    if (!result.ok) {
      setError(ERROR_MESSAGES[result.error]);
      return;
    }
    const ingredient = result.ingredient;
    setIngredients((prev) => [...prev, ingredient]);
    setName('');
    setExpiresOn('');
    setError(null);
  };

  const handleStartEdit = (index: number) => {
    const target = ingredients[index];
    if (!target) return;
    setEditingIndex(index);
    setName(target.name);
    setExpiresOn(target.expiresOn);
    setError(null);
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setName('');
    setExpiresOn('');
    setError(null);
  };

  const handleDelete = (index: number) => {
    setIngredients((prev) => removeIngredientAt(prev, index));
    if (editingIndex !== null) {
      if (index === editingIndex) {
        handleCancelEdit();
      } else if (index < editingIndex) {
        setEditingIndex(editingIndex - 1);
      }
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800 flex flex-col">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto w-full max-w-md px-4 py-5 sm:max-w-lg sm:py-6">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            UseFirst <span className="text-emerald-600">- 먼저 먹을 재료</span>
          </h1>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-4 py-6 sm:max-w-lg sm:py-8">
        {heroIngredient && (
          <section className="mb-6 rounded-xl border border-orange-200 bg-orange-50 p-5" aria-label="지금 먼저 드세요">
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">지금 먼저 드세요</p>
            <p className="mt-2 text-xl font-bold text-neutral-900">
              {heroIngredient.name}{getObjectParticle(heroIngredient.name)} 먼저 사용하세요.
            </p>
            {heroRecipe && (
              <p className="mt-1 text-sm text-neutral-700">
                {heroRecipe.name}{getObjectParticle(heroRecipe.name)} 만들 수 있어요.
              </p>
            )}
          </section>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="ingredient-name" className="mb-1.5 block text-sm font-medium text-neutral-700">
              재료명
            </label>
            <input
              id="ingredient-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="예: 우유"
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-base outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <div className="mt-2 flex flex-wrap gap-2" aria-label="빠른 재료 추가">
              {QUICK_ADD_INGREDIENTS.map((ingredient) => (
                <button
                  key={ingredient}
                  type="button"
                  onClick={() => {
                    setName(ingredient);
                    setError(null);
                  }}
                  className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm text-neutral-700 transition hover:bg-neutral-50"
                >
                  {ingredient}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="ingredient-date" className="mb-1.5 block text-sm font-medium text-neutral-700">
              소비기한
            </label>
            <input
              id="ingredient-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={expiresOn}
              onChange={(e) => {
                setExpiresOn(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-base outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-emerald-700 active:bg-emerald-800 sm:w-auto sm:px-8"
            >
              {editingIndex !== null ? '수정 저장' : '추가'}
            </button>
            {editingIndex !== null && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-base font-medium text-neutral-700 transition hover:bg-neutral-100 sm:w-auto sm:px-6"
              >
                취소
              </button>
            )}
          </div>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}
        </form>

        <section className="mt-8" aria-label="등록된 재료 목록">
          <div className="mb-3 flex flex-wrap gap-x-2 text-xs font-medium text-neutral-600" aria-label="소비기한별 재료 개수">
            <span>지금 사용 {statusCounts['use-now']}</span><span aria-hidden="true">·</span>
            <span>우선 사용 {statusCounts.high}</span><span aria-hidden="true">·</span>
            <span>나중에 {statusCounts.later}</span><span aria-hidden="true">·</span>
            <span>날짜 지남 {statusCounts.past}</span>
          </div>
          <h2 className="mb-3 text-sm font-semibold text-neutral-500">
            등록된 재료 <span className="font-normal">({ingredients.length})</span>
          </h2>
          {ingredients.length === 0 ? (
            <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-8 text-center text-sm text-neutral-400">
              아직 등록된 재료가 없습니다.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-100 overflow-hidden rounded-lg border border-neutral-200 bg-white">
              {ingredients
                .map((item, originalIndex) => ({ item, originalIndex }))
                .sort((a, b) => compareIngredients(a.item, b.item, referenceDate))
                .map(({ item, originalIndex }) => {
                  const daysLeft = getDaysLeft(item.expiresOn, referenceDate);
                  const status = classifyExpiry(daysLeft);
                  return (
                    <li
                      key={`${item.name}-${item.expiresOn}-${originalIndex}`}
                      className={`flex items-center justify-between gap-2 px-4 py-3 ${
                        editingIndex === originalIndex ? 'bg-emerald-50/50' : ''
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <span className="min-w-0 truncate font-medium">{item.name}</span>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${BADGE_STYLES[status]}`}>
                          {STATUS_LABELS[status]}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <div className="flex flex-col items-end">
                          <span className="text-sm tabular-nums text-neutral-500">{item.expiresOn}</span>
                          <span className="text-xs tabular-nums text-neutral-400">{getDaysLeftText(daysLeft)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(originalIndex)}
                            className="rounded border border-neutral-200 px-2 py-1 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100"
                          >
                            수정
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(originalIndex)}
                            className="rounded border border-neutral-200 px-2 py-1 text-xs font-medium text-neutral-600 transition hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                          >
                            삭제
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
            </ul>
          )}
        </section>

        <section className="mt-8" aria-label="추천 요리">
          <h2 className="mb-3 text-sm font-semibold text-neutral-500">추천 요리</h2>
          {recommendedRecipes.length === 0 ? (
            <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500">
              {NO_RECIPE_MESSAGE}
            </p>
          ) : (
            <ul className="space-y-2">
              {recommendedRecipes.map((recipe) => (
                <li key={recipe.id} className="rounded-lg border border-neutral-200 bg-white px-4 py-3">
                  <h3 className="font-semibold text-neutral-800">{recipe.name}</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5" aria-label="필수 재료">
                    {recipe.requiredIngredients.map((requiredName) => {
                      const item = ingredients.find((candidate) => candidate.name === requiredName);
                      const status = item
                        ? classifyExpiry(getDaysLeft(item.expiresOn, referenceDate))
                        : 'later';
                      return (
                        <span key={requiredName} className={`rounded-full px-2 py-1 text-xs font-medium ${BADGE_STYLES[status]}`}>
                          {requiredName}
                        </span>
                      );
                    })}
                  </div>
                  {recipe.optionalIngredients && (
                    <p className="mt-1 text-xs text-neutral-500">
                      추가로 있으면 좋은 재료: {recipe.optionalIngredients.join(', ')}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="border-t border-neutral-200 bg-white">
        <p className="mx-auto w-full max-w-md px-4 py-4 text-xs leading-relaxed text-neutral-400 sm:max-w-lg">
          {SAFETY_DISCLAIMER}
        </p>
      </footer>
    </div>
  );
}

export default App;
