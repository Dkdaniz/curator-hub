# Community Data

This project now uses two data sources:

- `community-platform.json`
: platform config, sidebar secondary links, and platform UI translations
- `catalog-content/<locale>.json`
: localized catalog content (`categories`, `subcategories`, `collections`, `tools`)

## Important

- Sidebar categories/subcategories are built at runtime by traversing `catalog-content/<locale>.json`.
- No category/subcategory is hardcoded in React components.

## Workflow

1. Edit catalog content in `apps/blog/data/catalog-content/en-US.json` and/or `apps/blog/data/catalog-content/pt-BR.json`.
2. Run:

```bash
npm run -w apps/blog i18n:sync
```

3. Open your PR.
