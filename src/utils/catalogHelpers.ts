import { ContractCategory, ContractTemplate } from '../types/sanadino';

export type TemplateCategoryFilter = 'all' | 'popular' | ContractCategory;
export type UtilityFilterTab = 'all' | 'popular';

/**
 * Filter contract templates by search query and category/popular filter,
 * sorting popular templates first while preserving relative order.
 */
export function filterAndSortTemplates(
  templates: ContractTemplate[],
  categoryFilter: TemplateCategoryFilter,
  searchQuery: string
): ContractTemplate[] {
  const q = searchQuery.trim().toLowerCase();
  const filtered = templates.filter((t) => {
    const catOk =
      categoryFilter === 'all'
        ? true
        : categoryFilter === 'popular'
          ? Boolean(t.isPopular)
          : t.category === categoryFilter;
    if (!catOk) return false;
    if (!q) return true;
    return (
      t.title.toLowerCase().includes(q) ||
      t.subtitle.toLowerCase().includes(q) ||
      t.partyOneRole.toLowerCase().includes(q) ||
      t.partyTwoRole.toLowerCase().includes(q)
    );
  });

  return [...filtered].sort(
    (a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular))
  );
}

/**
 * Sort items with `isPopular` first while optionally filtering to popular-only.
 */
export function filterAndSortPopularItems<T extends { isPopular?: boolean }>(
  items: readonly T[],
  filter: UtilityFilterTab
): T[] {
  const subset = filter === 'popular' ? items.filter((item) => Boolean(item.isPopular)) : [...items];
  return subset.sort((a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular)));
}
