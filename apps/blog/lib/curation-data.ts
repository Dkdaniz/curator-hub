import categoriesDataJson from "@/data/categories.json"
import toolsDataJson from "@/data/tools.json"

export type BadgeVariant = "highlight" | "new" | "sponsored"

export type CuratedItem = {
  name: string
  description: string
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

type CategoriesData = {
  categories: CategoryNavItem[]
  collections: CategoryNavItem[]
  navSecondary: SecondaryNavItem[]
}

type ToolsData = {
  defaultHash: string
  categories: CuratedCategory[]
}

const categoriesData = categoriesDataJson as CategoriesData
const toolsData = toolsDataJson as ToolsData

export const categoriesNav = categoriesData.categories
export const collectionsNav = categoriesData.collections
export const navSecondary = categoriesData.navSecondary

export const defaultHash = toolsData.defaultHash
export const curatedCategories = toolsData.categories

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

export const menuTrailByHash: Record<
  string,
  { section: "Category" | "Collection"; label: string }
> = (() => {
  const trail: Record<string, { section: "Category" | "Collection"; label: string }> = {}

  const addEntries = (
    section: "Category" | "Collection",
    entries: CategoryNavItem[]
  ) => {
    for (const entry of entries) {
      trail[entry.url.replace("#", "")] = { section, label: entry.title }
      for (const child of entry.items) {
        trail[child.url.replace("#", "")] = { section, label: child.title }
      }
    }
  }

  addEntries("Category", categoriesNav)
  addEntries("Collection", collectionsNav)

  return trail
})()
