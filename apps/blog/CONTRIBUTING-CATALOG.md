# Contributing Catalog Data

## Files

- Platform/UI: `apps/blog/data/community-platform.json`
- Catalog content per locale:
  - `apps/blog/data/catalog-content/en-US.json`
  - `apps/blog/data/catalog-content/pt-BR.json`

## For categories/subcategories/tools

Use locale catalog files above.

Structure per locale:
- `categories[]` with nested `subcategories[]`
- `collections[]`
- `tools[]` referencing `subcategories` and `collections` by id

## Validation

After changes:

```bash
npm run -w apps/blog i18n:sync
```

## Rules

- Keep ids stable (kebab-case)
- Tool `subcategories` ids must exist in category subcategories
- Tool `collections` ids must exist in collections list
