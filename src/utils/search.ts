import { Food, FoodCategory } from '../types/models';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function editDistanceSubsequenceScore(query: string, target: string): number {
  if (!query || !target) return 0;
  if (target === query) return 100;
  if (target.startsWith(query)) return 85;
  if (target.includes(query)) return 70;

  const queryTokens = query.split(' ');
  const matchedTokens = queryTokens.filter((token) => target.includes(token));
  if (matchedTokens.length > 0) {
    return 40 + Math.round((matchedTokens.length / queryTokens.length) * 25);
  }

  // Ordered subsequence fuzzy fallback for minor typos
  let qi = 0;
  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (target[ti] === query[qi]) qi++;
  }
  if (qi === query.length && query.length >= 3) {
    return 25;
  }
  return 0;
}

export function searchFoods(
  foods: Food[],
  query: string,
  category?: FoodCategory | 'All'
): Food[] {
  const filteredByCategory =
    category && category !== 'All'
      ? foods.filter((f) => f.category === category)
      : foods;

  const trimmed = normalize(query);
  if (!trimmed) {
    return filteredByCategory;
  }

  const scored = filteredByCategory
    .map((food) => {
      const nameScore = editDistanceSubsequenceScore(trimmed, normalize(food.name));
      const aliasScores = food.aliases.map((a) =>
        editDistanceSubsequenceScore(trimmed, normalize(a.label))
      );
      const bestAliasScore = aliasScores.length > 0 ? Math.max(...aliasScores) : 0;
      const categoryScore = editDistanceSubsequenceScore(trimmed, normalize(food.category)) * 0.4;
      const best = Math.max(nameScore, bestAliasScore, categoryScore);
      return { food, score: best };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.food.name.localeCompare(b.food.name));

  return scored.map((item) => item.food);
}
