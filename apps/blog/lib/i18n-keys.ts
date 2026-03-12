export function normalizeI18nKey(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function hashFromUrl(url: string) {
  return url.replace(/^#/, "")
}
