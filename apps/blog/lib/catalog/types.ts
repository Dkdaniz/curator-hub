export type CatalogConfig = {
  defaultCategorySlug: string
  defaultLocale: string
  fallbackLocale: string
}

export type TaxonomyCategory = {
  id: string
  slug: string
  parentId: string | null
  order?: number
  icon?: string | null
}

export type TaxonomyCollection = {
  id: string
  slug: string
  order?: number
}

export type CatalogTaxonomy = {
  categories: TaxonomyCategory[]
  collections: TaxonomyCollection[]
}

export type NavigationSecondaryItem = {
  id: string
  href: string
  icon: string
  order?: number
}

export type CatalogNavigation = {
  sidebar: {
    categoryRootIds: string[]
    collectionIds: string[]
  }
  secondary: NavigationSecondaryItem[]
}

export type Tool = {
  id: string
  slug: string
  name: string
  logo?: string | null
  coverImage?: string | null
  taxonomy: {
    categories: string[]
    collections: string[]
  }
  links: {
    website?: string | null
    social?: string | null
  }
  meta: {
    rating?: number | null
    featured?: boolean
    badge?: string | null
  }
  author?: {
    name: string
    avatarText?: string | null
    socialUrl?: string | null
  } | null
  order?: number
}

export type CatalogTools = {
  tools: Tool[]
}

export type UILocale = {
  sections: Record<string, string>
  actions: Record<string, string>
  labels: Record<string, string>
  newsletter: Record<string, string>
  sidebar: Record<string, unknown>
  userMenu: Record<string, string>
}

export type CatalogContentLocale = {
  badges: Record<string, string>
  categories: Array<{
    id: string
    label: string
    title: string
    subtitle: string
    subcategories: Array<{
      id: string
      label: string
      title: string
      subtitle: string
    }>
  }>
  collections: Array<{
    id: string
    label: string
  }>
  tools: Array<{
    id: string
    name?: string
    shortDescription?: string
    description?: string
    website?: string
    teamAuthor?: {
      name?: string
      network?: {
        name?: string
        url?: string
      }
    }
    subcategories: string[]
    collections: string[]
    badge?: string | null
    featured?: boolean
    rating?: number | null
    logo?: string | null
    bannerImagemUrl?: string | null
  }>
}

export type LocaleBundle = {
  ui: UILocale
  catalog: CatalogContentLocale
}

export type PlatformLocaleOnly = {
  ui: UILocale
}

export type PlatformLocales = Record<string, PlatformLocaleOnly>
export type CatalogContentLocales = Record<string, CatalogContentLocale>
export type LocaleResources = Record<string, LocaleBundle>

export type CommunityPlatformData = {
  localeConfig: {
    requiredLocales: string[]
    defaultLocale: string
    fallbackLocale: string
  }
  config: CatalogConfig
  navigation: CatalogNavigation
  locales: PlatformLocales
}

export type CommunityCatalogContentData = {
  localeConfig: {
    requiredLocales: string[]
    defaultLocale: string
    fallbackLocale: string
  }
  locales: CatalogContentLocales
}
