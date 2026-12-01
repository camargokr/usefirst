export type Ingredient = {
  name: string;
  expiresOn: string;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseIngredientInput(name: string, expiresOn: string): Ingredient | null {
  const trimmedName = name.trim();
  if (!trimmedName) return null;
  if (!expiresOn || !DATE_PATTERN.test(expiresOn)) return null;
  return { name: trimmedName, expiresOn };
}
