# Catalog Migration

## Current model

Catalog is split from platform copy:

- `data/community-platform.json`
  - locale config
  - app config
  - secondary navigation
  - platform UI strings
- `data/catalog-content/<locale>.json`
  - localized categories/subcategories
  - localized collections
  - localized tools
  - badges/templates

## Why

This avoids mixing platform copy and catalog copy.
The community can focus on catalog maintenance per locale.

## Adding catalog entries

Edit locale files directly:
- `data/catalog-content/en-US.json`
- `data/catalog-content/pt-BR.json`

Then run sync.

## Runtime behavior

Sidebar categories and subcategories are resolved dynamically from catalog-content locale data at runtime.
