import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const appRoot = path.resolve(__dirname, "..")
const dataDir = path.join(appRoot, "data")
const platformPath = path.join(dataDir, "community-platform.json")
const catalogDir = path.join(dataDir, "catalog-content")

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"))
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8")
}

const platform = readJson(platformPath)
const locales = platform.localeConfig?.requiredLocales ?? []
const defaultLocale = platform.localeConfig?.defaultLocale

if (!defaultLocale) {
  throw new Error("defaultLocale is missing in community-platform.json")
}

const defaultLocalePath = path.join(catalogDir, `${defaultLocale}.json`)
if (!fs.existsSync(defaultLocalePath)) {
  throw new Error(`Missing default locale file: ${defaultLocalePath}`)
}

const source = readJson(defaultLocalePath)
const sourceCategories = source.categories ?? []
const sourceCollections = source.collections ?? []
const sourceTools = source.tools ?? []

for (const locale of locales) {
  const localePath = path.join(catalogDir, `${locale}.json`)
  const current = fs.existsSync(localePath) ? readJson(localePath) : {}

  const categoryById = new Map((current.categories ?? []).map((entry) => [entry.id, entry]))
  const collectionById = new Map((current.collections ?? []).map((entry) => [entry.id, entry]))
  const toolById = new Map((current.tools ?? []).map((entry) => [entry.id, entry]))

  const nextCategories = sourceCategories.map((root) => {
    const currentRoot = categoryById.get(root.id) ?? {}
    const currentSubById = new Map((currentRoot.subcategories ?? []).map((sub) => [sub.id, sub]))

    return {
      id: root.id,
      label: currentRoot.label ?? root.label ?? root.id,
      title: currentRoot.title ?? currentRoot.label ?? root.title ?? root.label ?? root.id,
      subtitle: currentRoot.subtitle ?? root.subtitle ?? "",
      subcategories: (root.subcategories ?? []).map((sub) => {
        const currentSub = currentSubById.get(sub.id) ?? {}
        return {
          id: sub.id,
          label: currentSub.label ?? sub.label ?? sub.id,
          title: currentSub.title ?? currentSub.label ?? sub.title ?? sub.label ?? sub.id,
          subtitle: currentSub.subtitle ?? sub.subtitle ?? "",
        }
      }),
    }
  })

  const nextCollections = sourceCollections.map((collection) => {
    const currentCollection = collectionById.get(collection.id) ?? {}
    return {
      id: collection.id,
      label: currentCollection.label ?? collection.label ?? collection.id,
    }
  })

  const nextTools = sourceTools.map((tool) => {
    const currentTool = toolById.get(tool.id) ?? {}
    return {
      id: tool.id,
      name: currentTool.name ?? tool.name ?? tool.id,
      shortDescription: currentTool.shortDescription ?? tool.shortDescription ?? "",
      description: currentTool.description ?? tool.description ?? "",
      website: currentTool.website ?? tool.website ?? "",
      teamAuthor: {
        name: currentTool.teamAuthor?.name ?? tool.teamAuthor?.name ?? "",
        network: {
          name:
            currentTool.teamAuthor?.network?.name ??
            tool.teamAuthor?.network?.name ??
            "",
          url: currentTool.teamAuthor?.network?.url ?? tool.teamAuthor?.network?.url ?? "",
        },
      },
      subcategories: Array.from(
        new Set(
          (currentTool.subcategories?.length
            ? currentTool.subcategories
            : tool.subcategories) ?? []
        )
      ),
      collections: Array.from(
        new Set(
          (currentTool.collections?.length
            ? currentTool.collections
            : tool.collections) ?? []
        )
      ),
      badge: currentTool.badge ?? tool.badge ?? null,
      featured: Boolean(currentTool.featured ?? tool.featured),
      rating: currentTool.rating ?? tool.rating ?? null,
      logo: currentTool.logo ?? tool.logo ?? null,
      bannerImagemUrl:
        currentTool.bannerImagemUrl ?? tool.bannerImagemUrl ?? null,
    }
  })

  const nextLocale = {
    badges: current.badges ?? {},
    categories: nextCategories,
    collections: nextCollections,
    tools: nextTools,
  }

  writeJson(localePath, nextLocale)
  console.log(`Synced catalog-content locale: ${locale}`)
}
