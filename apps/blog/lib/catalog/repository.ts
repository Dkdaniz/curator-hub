import enUSCatalogContentJson from "@/data/catalog-content/en-US.json"
import ptBRCatalogContentJson from "@/data/catalog-content/pt-BR.json"
import platformJson from "@/data/community-platform.json"
import {
  catalogContentLocalesSchema,
  communityPlatformSchema,
} from "@/schemas/catalog/schemas"
import type {
  CatalogConfig,
  CatalogNavigation,
  CatalogTaxonomy,
  CatalogTools,
  LocaleBundle,
  LocaleResources,
} from "./types"

type LocaleConfig = {
  requiredLocales: string[]
  defaultLocale: string
  fallbackLocale: string
}

export type CatalogRepository = {
  config: CatalogConfig
  taxonomy: CatalogTaxonomy
  navigation: CatalogNavigation
  tools: CatalogTools
  localeConfig: LocaleConfig
  locales: LocaleResources
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function titleFromId(id: string) {
  return id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

function assertCatalogIntegrity(repo: CatalogRepository) {
  const categoryIds = new Set<string>()
  const categorySlugs = new Set<string>()

  for (const category of repo.taxonomy.categories) {
    if (categoryIds.has(category.id)) {
      throw new Error(`Duplicate category id: ${category.id}`)
    }
    if (categorySlugs.has(category.slug)) {
      throw new Error(`Duplicate category slug: ${category.slug}`)
    }

    categoryIds.add(category.id)
    categorySlugs.add(category.slug)
  }

  for (const category of repo.taxonomy.categories) {
    if (category.parentId && !categoryIds.has(category.parentId)) {
      throw new Error(
        `Category ${category.id} references missing parentId ${category.parentId}`
      )
    }
  }

  const collectionIds = new Set<string>()
  for (const collection of repo.taxonomy.collections) {
    if (collectionIds.has(collection.id)) {
      throw new Error(`Duplicate collection id: ${collection.id}`)
    }
    collectionIds.add(collection.id)
  }

  for (const tool of repo.tools.tools) {
    for (const categoryId of tool.taxonomy.categories) {
      if (!categoryIds.has(categoryId)) {
        throw new Error(
          `Tool ${tool.id} references missing category id ${categoryId}`
        )
      }
    }

    for (const collectionId of tool.taxonomy.collections) {
      if (!collectionIds.has(collectionId)) {
        throw new Error(
          `Tool ${tool.id} references missing collection id ${collectionId}`
        )
      }
    }
  }

  if (!categorySlugs.has(repo.config.defaultCategorySlug)) {
    throw new Error(
      `defaultCategorySlug ${repo.config.defaultCategorySlug} does not exist in taxonomy categories`
    )
  }

  for (const locale of repo.localeConfig.requiredLocales) {
    if (!repo.locales[locale]) {
      throw new Error(`Missing locale bundle: ${locale}`)
    }
  }
}

const parsedPlatform = communityPlatformSchema.parse(platformJson)
const parsedCatalogLocales = catalogContentLocalesSchema.parse({
  "en-US": enUSCatalogContentJson,
  "pt-BR": ptBRCatalogContentJson,
})

const localeConfig = parsedPlatform.localeConfig as LocaleConfig
const defaultLocaleCode = localeConfig.defaultLocale
const defaultCatalogLocale = parsedCatalogLocales[defaultLocaleCode]

if (!defaultCatalogLocale) {
  throw new Error(`Missing default catalog locale: ${defaultLocaleCode}`)
}

const catalogLocalesInOrder = localeConfig.requiredLocales
  .map((locale) => parsedCatalogLocales[locale])
  .filter((locale): locale is (typeof parsedCatalogLocales)[string] =>
    Boolean(locale)
  )

const categoryMap = new Map<
  string,
  { id: string; slug: string; parentId: string | null; order?: number; icon?: string | null }
>()

for (const localeCatalog of catalogLocalesInOrder) {
  for (const [rootOrder, root] of localeCatalog.categories.entries()) {
    if (!categoryMap.has(root.id)) {
      categoryMap.set(root.id, {
        id: root.id,
        slug: slugify(root.id),
        parentId: null,
        order: rootOrder,
        icon: "folder",
      })
    }

    for (const [subOrder, sub] of root.subcategories.entries()) {
      if (!categoryMap.has(sub.id)) {
        categoryMap.set(sub.id, {
          id: sub.id,
          slug: slugify(sub.id),
          parentId: root.id,
          order: subOrder,
        })
      }
    }
  }
}

const taxonomyCategories: CatalogTaxonomy["categories"] = Array.from(
  categoryMap.values()
).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

const collectionMap = new Map<string, { id: string; slug: string; order?: number }>()
for (const localeCatalog of catalogLocalesInOrder) {
  for (const [order, collection] of localeCatalog.collections.entries()) {
    if (!collectionMap.has(collection.id)) {
      collectionMap.set(collection.id, {
        id: collection.id,
        slug: slugify(collection.id),
        order,
      })
    }
  }
}

const taxonomyCollections: CatalogTaxonomy["collections"] = Array.from(
  collectionMap.values()
).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

const parentBySubcategory = new Map<string, string>()
for (const localeCatalog of catalogLocalesInOrder) {
  for (const root of localeCatalog.categories) {
    for (const sub of root.subcategories) {
      if (!parentBySubcategory.has(sub.id)) {
        parentBySubcategory.set(sub.id, root.id)
      }
    }
  }
}

const toolAggregate = new Map<
  string,
  {
    id: string
    name?: string
    website?: string
    teamAuthor?: { name?: string; network?: { url?: string } }
    badge?: string | null
    featured?: boolean
    rating?: number | null
    logo?: string | null
    coverImage?: string | null
    subcategories: Set<string>
    collections: Set<string>
    order: number
  }
>()

for (const [order, tool] of defaultCatalogLocale.tools.entries()) {
  toolAggregate.set(tool.id, {
    id: tool.id,
    name: tool.name,
    website: tool.website,
    teamAuthor: tool.teamAuthor,
    badge: tool.badge ?? null,
    featured: tool.featured,
    rating: tool.rating ?? null,
    logo: tool.logo ?? null,
    coverImage: tool.bannerImagemUrl ?? null,
    subcategories: new Set(tool.subcategories),
    collections: new Set(tool.collections),
    order,
  })
}

for (const localeCatalog of catalogLocalesInOrder) {
  for (const [order, tool] of localeCatalog.tools.entries()) {
    const existing = toolAggregate.get(tool.id)
    if (!existing) {
      toolAggregate.set(tool.id, {
        id: tool.id,
        name: tool.name,
        website: tool.website,
        teamAuthor: tool.teamAuthor,
        badge: tool.badge ?? null,
        featured: tool.featured,
        rating: tool.rating ?? null,
        logo: tool.logo ?? null,
        coverImage: tool.bannerImagemUrl ?? null,
        subcategories: new Set(tool.subcategories),
        collections: new Set(tool.collections),
        order,
      })
      continue
    }

    for (const subcategoryId of tool.subcategories) {
      existing.subcategories.add(subcategoryId)
    }
    for (const collectionId of tool.collections) {
      existing.collections.add(collectionId)
    }

    existing.name = existing.name ?? tool.name
    existing.website = existing.website ?? tool.website
    existing.teamAuthor = existing.teamAuthor ?? tool.teamAuthor
    existing.badge = existing.badge ?? tool.badge ?? null
    existing.featured = existing.featured ?? tool.featured
    existing.rating = existing.rating ?? tool.rating ?? null
    existing.logo = existing.logo ?? tool.logo ?? null
    existing.coverImage = existing.coverImage ?? tool.bannerImagemUrl ?? null
  }
}

const tools: CatalogTools["tools"] = Array.from(toolAggregate.values())
  .sort((a, b) => a.order - b.order)
  .map((tool, order) => {
    const taxonomyCategoriesForTool = Array.from(
      new Set(
        Array.from(tool.subcategories).flatMap((subcategoryId) => {
          const rootId = parentBySubcategory.get(subcategoryId)
          return rootId ? [rootId, subcategoryId] : [subcategoryId]
        })
      )
    )

    return {
      id: tool.id,
      slug: slugify(tool.id),
      name: tool.name ?? titleFromId(tool.id),
      logo: tool.logo ?? null,
      coverImage: tool.coverImage ?? null,
      taxonomy: {
        categories: taxonomyCategoriesForTool,
        collections: Array.from(tool.collections),
      },
      links: {
        website: tool.website ?? null,
        social: tool.teamAuthor?.network?.url ?? null,
      },
      meta: {
        rating: tool.rating ?? null,
        featured: Boolean(tool.featured),
        badge: tool.badge ?? null,
      },
      author: tool.teamAuthor?.name
        ? {
            name: tool.teamAuthor.name,
            avatarText: null,
            socialUrl: tool.teamAuthor.network?.url ?? null,
          }
        : null,
      order,
    }
  })

const defaultSubcategorySlug =
  defaultCatalogLocale.categories[0]?.subcategories?.[0]?.id ??
  defaultCatalogLocale.categories[0]?.id ??
  ""

const rootIds = defaultCatalogLocale.categories.map((category) => category.id)
const collectionIds = defaultCatalogLocale.collections.map((collection) => collection.id)

const navigation: CatalogNavigation = {
  sidebar: {
    categoryRootIds: parsedPlatform.navigation.sidebar.categoryRootIds?.length
      ? parsedPlatform.navigation.sidebar.categoryRootIds
      : rootIds,
    collectionIds: parsedPlatform.navigation.sidebar.collectionIds?.length
      ? parsedPlatform.navigation.sidebar.collectionIds
      : collectionIds,
  },
  secondary: parsedPlatform.navigation.secondary,
}

const locales: LocaleResources = Object.fromEntries(
  localeConfig.requiredLocales.map((locale) => {
    const platformLocale = parsedPlatform.locales[locale]
    const catalogLocale = parsedCatalogLocales[locale]

    if (!platformLocale) {
      throw new Error(`Missing platform ui locale: ${locale}`)
    }

    if (!catalogLocale) {
      throw new Error(`Missing catalog content locale: ${locale}`)
    }

    return [
      locale,
      {
        ui: platformLocale.ui,
        catalog: catalogLocale,
      },
    ]
  })
)

const repository: CatalogRepository = {
  config: {
    ...(parsedPlatform.config as CatalogConfig),
    defaultCategorySlug:
      parsedPlatform.config.defaultCategorySlug || slugify(defaultSubcategorySlug),
  },
  taxonomy: {
    categories: taxonomyCategories,
    collections: taxonomyCollections,
  },
  navigation,
  tools: { tools },
  localeConfig,
  locales,
}

assertCatalogIntegrity(repository)

export function getCatalogRepository() {
  return repository
}

export function getLocaleBundle(locale: string): LocaleBundle | null {
  return repository.locales[locale] ?? null
}
