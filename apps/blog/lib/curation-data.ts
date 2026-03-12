import {
  buildSidebarTree,
  getCatalogRepository,
  getChildCategories,
  getLocaleBundle,
  getToolsByCategory,
  resolveBadgeLabel,
  resolveCategoryLabel,
  resolveCategorySubtitle,
  resolveCategoryTitle,
  resolveCollectionLabel,
  resolveToolDescription,
  resolveToolShortDescription,
} from "@/lib/catalog"

export type BadgeVariant = string

export type CuratedItem = {
  id: string
  slug: string
  name: string
  description: string
  logoUrl?: string
  bannerImagemUrl?: string
  badge?: { label: string; variant: BadgeVariant }
  author?: string
  website?: string
  fullDescription?: string
}

export type CuratedCategory = {
  slug: string
  title: string
  subtitle: string
  items: CuratedItem[]
}

export type CategoryNavItem = {
  title: string
  url: string
  isActive?: boolean
  icon: "robot" | "wrench" | "book-open" | "folder"
  items: { title: string; url: string }[]
}

export type SecondaryNavItem = {
  title: string
  url: string
  icon: "lifebuoy" | "paper-plane"
}

const repo = getCatalogRepository()
const primaryLocale =
  getLocaleBundle(repo.localeConfig.defaultLocale) ??
  getLocaleBundle(repo.localeConfig.fallbackLocale)
const fallbackLocale =
  getLocaleBundle(repo.localeConfig.fallbackLocale) ?? primaryLocale

if (!primaryLocale || !fallbackLocale) {
  throw new Error("Locale bundles are missing for catalog rendering")
}

const locale = {
  primary: primaryLocale,
  fallback: fallbackLocale,
}

const sidebarTree = buildSidebarTree(repo)

function toNavIcon(icon: string | null | undefined): CategoryNavItem["icon"] {
  if (icon === "robot") return "robot"
  if (icon === "wrench") return "wrench"
  if (icon === "book-open") return "book-open"
  return "folder"
}

export const categoriesNav: CategoryNavItem[] = sidebarTree.categories.map(
  (rootNode, index) => ({
    title: resolveCategoryLabel(locale, rootNode.category.id, rootNode.category.slug),
    url: `#${rootNode.category.slug}`,
    isActive: index === 0,
    icon: toNavIcon(rootNode.category.icon),
    items: rootNode.children.map((child) => ({
      title: resolveCategoryLabel(locale, child.category.id, child.category.slug),
      url: `#${child.category.slug}`,
    })),
  })
)

export const collectionsNav: CategoryNavItem[] = sidebarTree.collections.map(
  (collection) => ({
    title: resolveCollectionLabel(locale, collection.id, collection.slug),
    url: `#${collection.slug}`,
    icon: "folder",
    items: [],
  })
)

export const navSecondary: SecondaryNavItem[] = sidebarTree.secondary.map((item) => ({
  title: item.id,
  url: item.href,
  icon: item.icon === "paper-plane" ? "paper-plane" : "lifebuoy",
}))

export const defaultHash = repo.config.defaultCategorySlug

const categoriesWithTools: CuratedCategory[] = repo.taxonomy.categories.map((category) => {
  const items = getToolsByCategory(repo, category.id).map<CuratedItem>((tool) => {
    const badgeLabel = resolveBadgeLabel(locale, tool.meta.badge)

    return {
      id: tool.id,
      slug: tool.slug,
      name: tool.name,
      description: resolveToolShortDescription(locale, tool),
      logoUrl: tool.logo ?? undefined,
      bannerImagemUrl: tool.coverImage ?? undefined,
      badge: tool.meta.badge
        ? {
            label: badgeLabel ?? tool.meta.badge,
            variant: tool.meta.badge,
          }
        : undefined,
      author: tool.author?.name ?? undefined,
      website: tool.links.website ?? undefined,
      fullDescription: resolveToolDescription(locale, tool),
    }
  })

  return {
    slug: category.slug,
    title: resolveCategoryTitle(locale, category.id, category.slug),
    subtitle: resolveCategorySubtitle(locale, category.id),
    items,
  }
})

export const curatedCategories = categoriesWithTools

export const curatedByCategory: Record<string, Omit<CuratedCategory, "slug">> =
  Object.fromEntries(
    curatedCategories.map((category) => [
      category.slug,
      {
        title: category.title,
        subtitle: category.subtitle,
        items: category.items,
      },
    ])
  )

const categoryDepthById = new Map<string, number>()

function getCategoryDepth(categoryId: string): number {
  const cached = categoryDepthById.get(categoryId)
  if (typeof cached === "number") {
    return cached
  }

  const category = repo.taxonomy.categories.find((entry) => entry.id === categoryId)
  if (!category || !category.parentId) {
    categoryDepthById.set(categoryId, 0)
    return 0
  }

  const depth = getCategoryDepth(category.parentId) + 1
  categoryDepthById.set(categoryId, depth)
  return depth
}

export const itemCategorySlugByName: Record<string, string> = Object.fromEntries(
  repo.tools.tools.map((tool) => {
    const sortedCategories = [...tool.taxonomy.categories].sort(
      (a, b) => getCategoryDepth(b) - getCategoryDepth(a)
    )

    const selectedCategoryId = sortedCategories[0] ?? tool.taxonomy.categories[0]
    const selectedCategory = repo.taxonomy.categories.find(
      (category) => category.id === selectedCategoryId
    )

    return [tool.name, selectedCategory?.slug ?? defaultHash]
  })
)

export const menuTrailByHash: Record<
  string,
  { section: "Category" | "Collection"; label: string }
> = (() => {
  const trail: Record<string, { section: "Category" | "Collection"; label: string }> = {}

  for (const category of repo.taxonomy.categories) {
    trail[category.slug] = {
      section: "Category",
      label: resolveCategoryLabel(locale, category.id, category.slug),
    }
  }

  for (const collection of repo.taxonomy.collections) {
    trail[collection.slug] = {
      section: "Collection",
      label: resolveCollectionLabel(locale, collection.id, collection.slug),
    }
  }

  return trail
})()

export function getCategoryChildrenBySlug(slug: string) {
  const category = repo.taxonomy.categories.find((entry) => entry.slug === slug)
  if (!category) {
    return []
  }

  return getChildCategories(repo, category.id)
}
