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
import { countIngredientsByStatus, getObjectParticle, selectHeroIngredient } from '@/lib/dashboard';
import { getAutocompleteSuggestions } from '@/lib/autocomplete';
import { QUICK_ADD_INGREDIENTS } from '@/lib/foods';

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
const CHIP_BUTTON_CLASSES = 'min-h-11 rounded-full border border-neutral-200 bg-white px-3 text-sm text-neutral-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2';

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
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const [newIngredientKey, setNewIngredientKey] = useState<string | null>(null);
  const [showAllQuickAdd, setShowAllQuickAdd] = useState(false);
  const [suggestionsDismissed, setSuggestionsDismissed] = useState(false);
  const [referenceDate] = useState<string>(() => getReferenceDate());
  const autocompleteSuggestions = suggestionsDismissed ? [] : getAutocompleteSuggestions(name);
  const visibleQuickAddIngredients = showAllQuickAdd
    ? QUICK_ADD_INGREDIENTS
    : QUICK_ADD_INGREDIENTS.slice(0, 8);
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
      const previousIngredient = ingredients[editingIndex];
      const statusChanged = previousIngredient &&
        classifyExpiry(getDaysLeft(previousIngredient.expiresOn, referenceDate)) !==
        classifyExpiry(getDaysLeft(result.ingredients[editingIndex]?.expiresOn ?? expiresOn, referenceDate));
      setIngredients(result.ingredients);
      if (statusChanged) {
        setHighlightedIndex(editingIndex);
        window.setTimeout(() => setHighlightedIndex(null), 1200);
      }
      setEditingIndex(null);
      setName('');
      setExpiresOn('');
      setSuggestionsDismissed(false);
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
    setNewIngredientKey(`${ingredient.name}-${ingredient.expiresOn}-${ingredients.length}`);
    window.setTimeout(() => setNewIngredientKey(null), 1200);
    setName('');
    setExpiresOn('');
    setSuggestionsDismissed(false);
    setError(null);
  };

  const handleStartEdit = (index: number) => {
    const target = ingredients[index];
    if (!target) return;
    setEditingIndex(index);
    setName(target.name);
    setExpiresOn(target.expiresOn);
    setSuggestionsDismissed(true);
    setError(null);
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setName('');
    setExpiresOn('');
    setSuggestionsDismissed(false);
    setError(null);
  };

  const handleSelectIngredientName = (ingredient: string) => {
    setName(ingredient);
    setSuggestionsDismissed(true);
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
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-emerald-50/70 via-neutral-50 to-white text-neutral-800">
      <header className="w-full px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="mx-auto w-full max-w-6xl rounded-2xl border border-white bg-white/90 px-5 py-4 shadow-sm sm:px-7 sm:py-5">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            UseFirst <span className="text-emerald-600">- 먼저 먹을 재료</span>
          </h1>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
        <div className="mb-5 grid gap-4 md:grid-cols-2">
          {heroIngredient && (
            <section className="motion-safe:animate-fade-up rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-100 to-amber-50 p-5 shadow-sm sm:p-6" aria-label="지금 먼저 드세요">
              <p className="text-xs font-bold uppercase tracking-wide text-orange-800">지금 먼저 드세요</p>
              <p className="mt-2 text-xl font-bold text-neutral-900 sm:text-2xl">
                {heroIngredient.name}{getObjectParticle(heroIngredient.name)} 먼저 사용하세요.
              </p>
              {heroRecipe && (
                <p className="mt-1 text-sm text-neutral-700">
                  {heroRecipe.name}{getObjectParticle(heroRecipe.name)} 만들 수 있어요.
                </p>
              )}
            </section>
          )}
          <section className={`flex flex-col justify-center rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-6 ${heroIngredient ? '' : 'md:col-span-2'}`} aria-label="소비기한별 재료 개수">
            <h2 className="mb-3 text-sm font-semibold text-neutral-500">재료 상태 요약</h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-sm font-semibold">
              <span className="text-orange-800">지금 사용 {statusCounts['use-now']}</span>
              <span aria-hidden="true" className="text-neutral-300">·</span>
              <span className="text-yellow-800">우선 사용 {statusCounts.high}</span>
              <span aria-hidden="true" className="text-neutral-300">·</span>
              <span className="text-emerald-800">나중에 {statusCounts.later}</span>
              <span aria-hidden="true" className="text-neutral-300">·</span>
              <span className="text-neutral-600">날짜 지남 {statusCounts.past}</span>
            </div>
          </section>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(18rem,0.85fr)_minmax(0,1.15fr)]">
        <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-6">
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
                setSuggestionsDismissed(false);
                if (error) setError(null);
              }}
              aria-autocomplete="list"
              aria-expanded={autocompleteSuggestions.length > 0}
              aria-controls={autocompleteSuggestions.length > 0 ? 'ingredient-name-suggestions' : undefined}
              placeholder="예: 우유"
              className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base outline-none transition focus-visible:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-200"
            />
            {autocompleteSuggestions.length > 0 && (
              <div
                id="ingredient-name-suggestions"
                className="mt-2 flex flex-wrap gap-2"
                aria-label="재료명 자동완성 제안"
              >
                {autocompleteSuggestions.map((ingredient) => (
                  <button
                    key={ingredient}
                    type="button"
                    onClick={() => handleSelectIngredientName(ingredient)}
                    className={CHIP_BUTTON_CLASSES}
                  >
                    {ingredient}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-2" aria-label="빠른 재료 추가">
              <div id="quick-add-options" className="flex flex-wrap gap-2">
                {visibleQuickAddIngredients.map((ingredient) => (
                  <button
                    key={ingredient}
                    type="button"
                    onClick={() => handleSelectIngredientName(ingredient)}
                    className={CHIP_BUTTON_CLASSES}
                  >
                    {ingredient}
                  </button>
                ))}
              </div>
              {QUICK_ADD_INGREDIENTS.length > 8 && (
                <button
                  type="button"
                  aria-expanded={showAllQuickAdd}
                  aria-controls="quick-add-options"
                  onClick={() => setShowAllQuickAdd((expanded) => !expanded)}
                  className={`${CHIP_BUTTON_CLASSES} mt-2`}
                >
                  {showAllQuickAdd ? '접기' : '더 보기'}
                </button>
              )}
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
              className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base outline-none transition focus-visible:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-200"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="min-h-11 w-full rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 active:bg-emerald-900 sm:w-auto sm:px-8"
            >
              {editingIndex !== null ? '수정 저장' : '추가'}
            </button>
            {editingIndex !== null && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base font-medium text-neutral-700 transition hover:-translate-y-0.5 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:w-auto sm:px-6"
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

        <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-6" aria-label="등록된 재료 목록">
          <h2 className="mb-4 text-base font-semibold text-neutral-800">
            등록된 재료 <span className="font-normal">({ingredients.length})</span>
          </h2>
          {ingredients.length === 0 ? (
            <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-8 text-center text-sm text-neutral-400">
              아직 등록된 재료가 없습니다.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-100 overflow-hidden rounded-xl border border-neutral-200 bg-white">
              {ingredients
                .map((item, originalIndex) => ({ item, originalIndex }))
                .sort((a, b) => compareIngredients(a.item, b.item, referenceDate))
                .map(({ item, originalIndex }) => {
                  const daysLeft = getDaysLeft(item.expiresOn, referenceDate);
                  const status = classifyExpiry(daysLeft);
                  const rowKey = `${item.name}-${item.expiresOn}-${originalIndex}`;
                  return (
                    <li
                      key={rowKey}
                      className={`flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                        newIngredientKey === rowKey ? 'motion-safe:animate-fade-up' : ''
                      } ${
                        highlightedIndex === originalIndex ? 'motion-safe:animate-highlight' : editingIndex === originalIndex ? 'bg-emerald-50/50' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="min-w-0 truncate font-medium">{item.name}</span>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${BADGE_STYLES[status]}`}>
                          {STATUS_LABELS[status]}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center justify-between gap-2.5 sm:justify-start">
                        <div className="flex flex-col items-end">
                          <span className="text-sm tabular-nums text-neutral-500">{item.expiresOn}</span>
                          <span className="text-xs tabular-nums text-neutral-400">{getDaysLeftText(daysLeft)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(originalIndex)}
                            className="min-h-11 min-w-11 rounded-lg border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600 transition hover:-translate-y-0.5 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                          >
                            수정
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(originalIndex)}
                            className="min-h-11 min-w-11 rounded-lg border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600 transition hover:-translate-y-0.5 hover:border-neutral-300 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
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

        <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2" aria-label="추천 요리">
          <h2 className="mb-4 text-base font-semibold text-neutral-800">추천 요리</h2>
          {recommendedRecipes.length === 0 ? (
            <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500">
              {NO_RECIPE_MESSAGE}
            </p>
          ) : (
            <ul className="space-y-2">
              {recommendedRecipes.map((recipe) => (
                <li key={recipe.id} className="motion-safe:animate-fade-up rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-3">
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
        </div>
      </main>

      <footer className="mt-5 border-t border-neutral-200 bg-white/90">
        <p className="mx-auto w-full max-w-6xl px-4 py-4 text-xs leading-relaxed text-neutral-500 sm:px-6">
          {SAFETY_DISCLAIMER}
        </p>
      </footer>
    </div>
  );
}

export default App;
