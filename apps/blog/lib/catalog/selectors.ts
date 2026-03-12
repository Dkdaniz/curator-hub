import type { CatalogRepository } from "./repository"
import type {
  LocaleBundle,
  NavigationSecondaryItem,
  TaxonomyCategory,
  TaxonomyCollection,
  Tool,
} from "./types"

type LocalePair = {
  primary: LocaleBundle
  fallback: LocaleBundle
}

export type SidebarCategoryNode = {
  category: TaxonomyCategory
  children: SidebarCategoryNode[]
}

export type SidebarTree = {
  categories: SidebarCategoryNode[]
  collections: TaxonomyCollection[]
  secondary: NavigationSecondaryItem[]
}

function sortByOrder<T extends { order?: number }>(items: T[]) {
  return [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

function formatFromSlug(slug: string) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

function findLocalizedCategory(locale: LocaleBundle, categoryId: string) {
  for (const root of locale.catalog.categories) {
    if (root.id === categoryId) {
      return root
    }
    const sub = root.subcategories.find((entry) => entry.id === categoryId)
    if (sub) {
      return sub
    }
  }
  return null
}

function findLocalizedCollection(locale: LocaleBundle, collectionId: string) {
  return locale.catalog.collections.find((entry) => entry.id === collectionId) ?? null
}

function findLocalizedTool(locale: LocaleBundle, toolId: string) {
  return locale.catalog.tools.find((entry) => entry.id === toolId) ?? null
}

export function getCategoryById(repo: CatalogRepository, id: string) {
  return repo.taxonomy.categories.find((category) => category.id === id) ?? null
}

export function getCategoryBySlug(repo: CatalogRepository, slug: string) {
  return repo.taxonomy.categories.find((category) => category.slug === slug) ?? null
}

export function getCollectionById(repo: CatalogRepository, id: string) {
  return repo.taxonomy.collections.find((collection) => collection.id === id) ?? null
}

export function getCollectionBySlug(repo: CatalogRepository, slug: string) {
  return (
    repo.taxonomy.collections.find((collection) => collection.slug === slug) ?? null
  )
}

export function getToolById(repo: CatalogRepository, id: string) {
  return repo.tools.tools.find((tool) => tool.id === id) ?? null
}

export function getToolBySlug(repo: CatalogRepository, slug: string) {
  return repo.tools.tools.find((tool) => tool.slug === slug) ?? null
}

export function getToolsByCategory(repo: CatalogRepository, categoryId: string) {
  return sortByOrder(
    repo.tools.tools.filter((tool) => tool.taxonomy.categories.includes(categoryId))
  )
}

export function getToolsByCollection(repo: CatalogRepository, collectionId: string) {
  return sortByOrder(
    repo.tools.tools.filter((tool) =>
      tool.taxonomy.collections.includes(collectionId)
    )
  )
}

export function getFeaturedTools(repo: CatalogRepository) {
  return sortByOrder(repo.tools.tools.filter((tool) => tool.meta.featured))
}

export function getFeaturedToolsByCategory(
  repo: CatalogRepository,
  categoryId: string
) {
  return sortByOrder(
    repo.tools.tools.filter(
      (tool) =>
        tool.meta.featured && tool.taxonomy.categories.includes(categoryId)
    )
  )
}

export function getRootCategories(repo: CatalogRepository) {
  return sortByOrder(
    repo.taxonomy.categories.filter((category) => category.parentId === null)
  )
}

export function getChildCategories(repo: CatalogRepository, parentId: string) {
  return sortByOrder(
    repo.taxonomy.categories.filter((category) => category.parentId === parentId)
  )
}

export function buildSidebarTree(repo: CatalogRepository): SidebarTree {
  const buildNode = (categoryId: string): SidebarCategoryNode | null => {
    const category = getCategoryById(repo, categoryId)
    if (!category) {
      return null
    }

    const children = getChildCategories(repo, category.id)
      .map((child) => buildNode(child.id))
      .filter((node): node is SidebarCategoryNode => node !== null)

    return { category, children }
  }

  const categories = repo.navigation.sidebar.categoryRootIds
    .map((id) => buildNode(id))
    .filter((node): node is SidebarCategoryNode => node !== null)

  const collections = repo.navigation.sidebar.collectionIds
    .map((id) => getCollectionById(repo, id))
    .filter((collection): collection is TaxonomyCollection => collection !== null)

  return {
    categories,
    collections,
    secondary: sortByOrder(repo.navigation.secondary),
  }
}

export function resolveCategoryLabel(
  locale: LocalePair,
  categoryId: string,
  fallbackSlug: string
) {
  return (
    findLocalizedCategory(locale.primary, categoryId)?.label ??
    findLocalizedCategory(locale.fallback, categoryId)?.label ??
    formatFromSlug(fallbackSlug)
  )
}

export function resolveCategoryTitle(
  locale: LocalePair,
  categoryId: string,
  fallbackSlug: string
) {
  return (
    findLocalizedCategory(locale.primary, categoryId)?.title ??
    findLocalizedCategory(locale.fallback, categoryId)?.title ??
    resolveCategoryLabel(locale, categoryId, fallbackSlug)
  )
}

export function resolveCategorySubtitle(locale: LocalePair, categoryId: string) {
  return (
    findLocalizedCategory(locale.primary, categoryId)?.subtitle ??
    findLocalizedCategory(locale.fallback, categoryId)?.subtitle ??
    ""
  )
}

export function resolveCollectionLabel(
  locale: LocalePair,
  collectionId: string,
  fallbackSlug: string
) {
  return (
    findLocalizedCollection(locale.primary, collectionId)?.label ??
    findLocalizedCollection(locale.fallback, collectionId)?.label ??
    formatFromSlug(fallbackSlug)
  )
}

export function resolveToolShortDescription(locale: LocalePair, tool: Tool) {
  return (
    findLocalizedTool(locale.primary, tool.id)?.shortDescription ??
    findLocalizedTool(locale.fallback, tool.id)?.shortDescription ??
    ""
  )
}

export function resolveToolDescription(locale: LocalePair, tool: Tool) {
  return (
    findLocalizedTool(locale.primary, tool.id)?.description ??
    findLocalizedTool(locale.fallback, tool.id)?.description ??
    ""
  )
}

export function resolveBadgeLabel(
  locale: LocalePair,
  badgeKey: string | null | undefined
) {
  if (!badgeKey) {
    return null
  }

  return (
    locale.primary.catalog.badges[badgeKey] ??
    locale.fallback.catalog.badges[badgeKey] ??
    formatFromSlug(badgeKey)
  )
}
