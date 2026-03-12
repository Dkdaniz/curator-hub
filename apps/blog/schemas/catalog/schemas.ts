import { z } from "zod"

export const catalogConfigSchema = z.object({
  defaultCategorySlug: z.string().min(1),
  defaultLocale: z.string().min(1),
  fallbackLocale: z.string().min(1),
})

export const taxonomyCategorySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  parentId: z.string().min(1).nullable(),
  order: z.number().int().optional(),
  icon: z.string().min(1).nullable().optional(),
})

export const taxonomyCollectionSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  order: z.number().int().optional(),
})

export const catalogTaxonomySchema = z.object({
  categories: z.array(taxonomyCategorySchema),
  collections: z.array(taxonomyCollectionSchema),
})

export const navigationSecondaryItemSchema = z.object({
  id: z.string().min(1),
  href: z.string().min(1),
  icon: z.string().min(1),
  order: z.number().int().optional(),
})

export const catalogNavigationSchema = z.object({
  sidebar: z.object({
    categoryRootIds: z.array(z.string().min(1)),
    collectionIds: z.array(z.string().min(1)),
  }),
  secondary: z.array(navigationSecondaryItemSchema),
})

export const toolSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  logo: z.string().nullable().optional(),
  coverImage: z.string().nullable().optional(),
  taxonomy: z.object({
    categories: z.array(z.string().min(1)),
    collections: z.array(z.string().min(1)),
  }),
  links: z.object({
    website: z.string().nullable().optional(),
    social: z.string().nullable().optional(),
  }),
  meta: z.object({
    rating: z.number().nullable().optional(),
    featured: z.boolean().optional(),
    badge: z.string().nullable().optional(),
  }),
  author: z
    .object({
      name: z.string().min(1),
      avatarText: z.string().nullable().optional(),
      socialUrl: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  order: z.number().int().optional(),
})

export const catalogToolsSchema = z.object({
  tools: z.array(toolSchema),
})

export const uiLocaleSchema = z.object({
  sections: z.record(z.string(), z.string()),
  actions: z.record(z.string(), z.string()),
  labels: z.record(z.string(), z.string()),
  newsletter: z.record(z.string(), z.string()),
  sidebar: z.record(z.string(), z.unknown()),
  userMenu: z.record(z.string(), z.string()),
})

export const catalogContentLocaleSchema = z.object({
  badges: z.record(z.string(), z.string()),
  categories: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().min(1),
      title: z.string().min(1),
      subtitle: z.string().default(""),
      subcategories: z.array(
        z.object({
          id: z.string().min(1),
          label: z.string().min(1),
          title: z.string().min(1),
          subtitle: z.string().default(""),
        })
      ),
    })
  ),
  collections: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().min(1),
    })
  ),
  tools: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string().optional(),
      shortDescription: z.string().optional(),
      description: z.string().optional(),
      website: z.string().optional(),
      teamAuthor: z
        .object({
          name: z.string().optional(),
          network: z
            .object({
              name: z.string().optional(),
              url: z.string().optional(),
            })
            .optional(),
        })
        .optional(),
      subcategories: z.array(z.string().min(1)),
      collections: z.array(z.string().min(1)),
      badge: z.string().nullable().optional(),
      featured: z.boolean().optional(),
      rating: z.number().nullable().optional(),
      logo: z.string().nullable().optional(),
      bannerImagemUrl: z.string().nullable().optional(),
    })
  ),
})

export const localeConfigSchema = z.object({
  requiredLocales: z.array(z.string().min(1)).min(1),
  defaultLocale: z.string().min(1),
  fallbackLocale: z.string().min(1),
})

export const communityPlatformSchema = z.object({
  localeConfig: localeConfigSchema,
  config: catalogConfigSchema,
  navigation: catalogNavigationSchema,
  locales: z.record(z.string(), z.object({ ui: uiLocaleSchema })),
})

export const catalogContentLocalesSchema = z.record(
  z.string(),
  catalogContentLocaleSchema
)
