import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import { getCatalogRepository } from "./catalog"
import { normalizeI18nKey } from "./i18n-keys"

type LocaleBundle = {
  ui: {
    sections?: Record<string, string>
    actions?: Record<string, string>
    labels?: Record<string, string>
    newsletter?: Record<string, string>
    sidebar?: Record<string, unknown>
    userMenu?: Record<string, string>
  }
  catalog: {
    badges?: Record<string, string>
    categories?: Array<{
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
    collections?: Array<{ id: string; label: string }>
    navigation?: {
      secondary?: Record<string, string>
    }
    tools?: Array<{ id: string; shortDescription?: string; description?: string }>
  }
}

type LocaleResources = Record<string, LocaleBundle>

const repository = getCatalogRepository()
const localeConfig = repository.localeConfig
const localeResources = repository.locales as LocaleResources
const taxonomy = repository.taxonomy
const tools = repository.tools
const config = repository.config

const categoryById = new Map(taxonomy.categories.map((category) => [category.id, category]))
const collectionById = new Map(
  taxonomy.collections.map((collection) => [collection.id, collection])
)

function buildLegacyTranslation(bundle: LocaleBundle) {
  const hashLabels: Record<string, string> = {}
  const categories: Record<string, { title: string; subtitle: string }> = {}
  const items: Record<string, Record<string, { description: string }>> = {}
  const toolDescriptions: Record<string, string> = {}

  const localizedCategoryById = new Map<
    string,
    { label?: string; title?: string; subtitle?: string }
  >()
  for (const root of bundle.catalog.categories ?? []) {
    localizedCategoryById.set(root.id, root)
    for (const sub of root.subcategories ?? []) {
      localizedCategoryById.set(sub.id, sub)
    }
  }

  const localizedCollectionById = new Map(
    (bundle.catalog.collections ?? []).map((collection) => [collection.id, collection])
  )

  const localizedToolById = new Map(
    (bundle.catalog.tools ?? []).map((tool) => [tool.id, tool])
  )

  for (const category of taxonomy.categories) {
    const localized = localizedCategoryById.get(category.id)
    hashLabels[category.slug] = localized?.label ?? localized?.title ?? category.slug

    categories[category.slug] = {
      title: localized?.title ?? localized?.label ?? category.slug,
      subtitle: localized?.subtitle ?? "",
    }
  }

  for (const collection of taxonomy.collections) {
    const localized = localizedCollectionById.get(collection.id)
    hashLabels[collection.slug] = localized?.label ?? collection.slug
  }

  for (const tool of tools.tools) {
    const localizedTool = localizedToolById.get(tool.id)
    const shortDescription = localizedTool?.shortDescription ?? ""
    const longDescription = localizedTool?.description ?? ""
    const normalizedToolKey = normalizeI18nKey(tool.name)
    toolDescriptions[tool.id] = longDescription

    for (const categoryId of tool.taxonomy.categories) {
      const category = categoryById.get(categoryId)
      if (!category) {
        continue
      }

      if (!items[category.slug]) {
        items[category.slug] = {}
      }

      items[category.slug][normalizedToolKey] = {
        description: shortDescription,
      }
    }
  }

  return {
    sections: bundle.ui.sections ?? {},
    actions: bundle.ui.actions ?? {},
    labels: bundle.ui.labels ?? {},
    newsletter: bundle.ui.newsletter ?? {},
    sidebar: bundle.ui.sidebar ?? {},
    userMenu: bundle.ui.userMenu ?? {},
    badges: bundle.catalog.badges ?? {},
    curation: {
      hashLabels,
      categories,
      items,
      toolDescriptions,
    },
    runtime: {
      defaultCategorySlug: config.defaultCategorySlug,
      fallbackLocale: localeConfig.fallbackLocale,
      collections: Object.fromEntries(
        Array.from(collectionById.values()).map((collection) => [collection.id, collection.slug])
      ),
    },
  }
}

const resources = Object.fromEntries(
  localeConfig.requiredLocales.map((locale) => {
    const bundle = localeResources[locale]
    if (!bundle) {
      throw new Error(`Missing locale resource bundle for ${locale}`)
    }

    return [locale, { translation: buildLegacyTranslation(bundle) }]
  })
)

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: localeConfig.defaultLocale,
    fallbackLng: localeConfig.fallbackLocale,
    interpolation: {
      escapeValue: false,
    },
  })
}

export { i18n }
