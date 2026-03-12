"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { useTranslation } from "react-i18next"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  categoriesNav,
  collectionsNav,
  navSecondary,
  type CategoryNavItem,
} from "@/lib/curation-data"
import { hashFromUrl, normalizeI18nKey } from "@/lib/i18n-keys"
import { GlowingEffect } from "@repo/ui/glowing-effect"
import { Input } from "@repo/ui/input"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "./sidebar"
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  CommandIcon,
  FolderIcon,
  LifebuoyIcon,
  MagnifyingGlassIcon,
  PaperPlaneTiltIcon,
  RobotIcon,
  WrenchIcon,
  XIcon,
} from "@phosphor-icons/react"

function navIcon(icon: CategoryNavItem["icon"]): React.ReactNode {
  if (icon === "robot") return <RobotIcon />
  if (icon === "wrench") return <WrenchIcon />
  if (icon === "book-open") return <BookOpenIcon />
  return <FolderIcon />
}

function secondaryIcon(icon: "lifebuoy" | "paper-plane"): React.ReactNode {
  if (icon === "lifebuoy") return <LifebuoyIcon />
  return <PaperPlaneTiltIcon />
}

type SearchEntry = {
  key: string
  group: "Category" | "Collection"
  title: string
  subtitle: string
  url: string
  icon: React.ReactNode
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { t } = useTranslation()
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const [isMounted, setIsMounted] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  const resultsRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    setIsMounted(true)
  }, [])

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isCmdOrCtrl = event.metaKey || event.ctrlKey
      if (!isCmdOrCtrl || event.key.toLowerCase() !== "k") {
        return
      }
      event.preventDefault()
      setIsSearchOpen(true)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  React.useEffect(() => {
    if (!isSearchOpen) {
      return
    }
    setSelectedIndex(0)
    const id = window.setTimeout(() => searchInputRef.current?.focus(), 0)
    return () => window.clearTimeout(id)
  }, [isSearchOpen])

  const categoryItems = React.useMemo(
    () =>
      categoriesNav.map((item) => ({
        ...item,
        title: t(`curation.hashLabels.${hashFromUrl(item.url)}`, {
          defaultValue: item.title,
        }),
        items: item.items.map((sub) => ({
          ...sub,
          title: t(`curation.hashLabels.${hashFromUrl(sub.url)}`, {
            defaultValue: sub.title,
          }),
        })),
        icon: navIcon(item.icon),
      })),
    [t]
  )

  const collectionItems = React.useMemo(
    () =>
      collectionsNav.map((item) => ({
        ...item,
        title: t(`curation.hashLabels.${hashFromUrl(item.url)}`, {
          defaultValue: item.title,
        }),
        items: item.items.map((sub) => ({
          ...sub,
          title: t(`curation.hashLabels.${hashFromUrl(sub.url)}`, {
            defaultValue: sub.title,
          }),
        })),
        icon: navIcon(item.icon),
      })),
    [t]
  )

  const searchEntries = React.useMemo<SearchEntry[]>(
    () =>
      categoryItems.flatMap((item) => [
        {
          key: `category-${item.title}`,
          group: "Category" as const,
          title: item.title,
          subtitle: t("sections.category"),
          url: item.url,
          icon: item.icon,
        },
        ...(item.items ?? []).map((sub) => ({
          key: `category-${item.title}-${sub.title}`,
          group: "Category" as const,
          title: sub.title,
          subtitle: item.title,
          url: sub.url,
          icon: item.icon,
        })),
      ]),
    [categoryItems, t]
  )

  const collectionEntries = React.useMemo<SearchEntry[]>(
    () =>
      collectionItems.flatMap((item) => [
        {
          key: `collection-${item.title}`,
          group: "Collection" as const,
          title: item.title,
          subtitle: t("sections.collection"),
          url: item.url,
          icon: item.icon,
        },
        ...(item.items ?? []).map((sub) => ({
          key: `collection-${item.title}-${sub.title}`,
          group: "Collection" as const,
          title: sub.title,
          subtitle: item.title,
          url: sub.url,
          icon: item.icon,
        })),
      ]),
    [collectionItems, t]
  )

  const allEntries = React.useMemo(
    () => [...searchEntries, ...collectionEntries],
    [searchEntries, collectionEntries]
  )

  const filteredResults = React.useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) {
      return allEntries
    }
    return allEntries.filter((entry) =>
      `${entry.title} ${entry.subtitle} ${entry.group}`
        .toLowerCase()
        .includes(term)
    )
  }, [allEntries, query])

  const openResult = React.useCallback((entry: SearchEntry) => {
    setIsSearchOpen(false)
    if (entry.url && entry.url !== "#") {
      window.location.assign(entry.url)
    }
  }, [])

  React.useEffect(() => {
    if (!isSearchOpen) {
      return
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsSearchOpen(false)
        return
      }

      if (!filteredResults.length) {
        return
      }

      if (event.key === "ArrowDown") {
        event.preventDefault()
        setSelectedIndex((prev) => (prev + 1) % filteredResults.length)
        return
      }

      if (event.key === "ArrowUp") {
        event.preventDefault()
        setSelectedIndex((prev) =>
          prev === 0 ? filteredResults.length - 1 : prev - 1
        )
        return
      }

      if (event.key === "Enter") {
        event.preventDefault()
        const active = filteredResults[selectedIndex]
        if (active) {
          openResult(active)
        }
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [filteredResults, isSearchOpen, openResult, selectedIndex])

  React.useEffect(() => {
    if (!filteredResults.length) {
      setSelectedIndex(0)
      return
    }
    if (selectedIndex >= filteredResults.length) {
      setSelectedIndex(0)
    }
  }, [filteredResults, selectedIndex])

  React.useEffect(() => {
    if (!isSearchOpen) {
      return
    }

    const activeItem = resultsRef.current?.querySelector<HTMLElement>(
      `[data-result-index="${selectedIndex}"]`
    )

    activeItem?.scrollIntoView({
      block: "nearest",
    })
  }, [isSearchOpen, selectedIndex])

  const categoryResults = React.useMemo(
    () => filteredResults.filter((entry) => entry.group === "Category"),
    [filteredResults]
  )

  const collectionResults = React.useMemo(
    () => filteredResults.filter((entry) => entry.group === "Collection"),
    [filteredResults]
  )

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex h-12 w-full items-center gap-2 overflow-hidden rounded-lg p-2 text-left text-xs">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <CommandIcon className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{t("sidebar.company")}</span>
                <span className="truncate text-xs">{t("sidebar.plan")}</span>
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <div className="px-2 pt-2">
          <div className="relative rounded-xl">
            <GlowingEffect
              blur={0}
              borderWidth={1}
              spread={52}
              glow={true}
              disabled={false}
              proximity={44}
              inactiveZone={0.28}
              effectColor="#6b7280"
            />
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="group relative z-10 flex h-9 w-full items-center gap-2 rounded-xl border border-zinc-600 bg-zinc-800 px-2.5 text-xs text-zinc-300 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset] transition-all hover:text-zinc-100"
            >
              <MagnifyingGlassIcon className="size-3.5 text-zinc-400 group-hover:text-zinc-200" />
              <span className="flex-1 text-left">{t("sidebar.search")}</span>
              <kbd className="rounded-md border border-zinc-600 bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-400 shadow-sm">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>

        <NavMain label={t("sections.category")} items={categoryItems} />
        <NavMain label={t("sections.collection")} items={collectionItems} />

        <NavSecondary
          items={navSecondary.map((item) => ({
            ...item,
            title: t(`sidebar.secondary.${normalizeI18nKey(item.title)}`, {
              defaultValue: item.title,
            }),
            icon: secondaryIcon(item.icon),
          }))}
          className="mt-auto"
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: "shadcn",
            email: "m@example.com",
            avatar: "/avatars/shadcn.jpg",
          }}
        />
      </SidebarFooter>

      {isMounted && isSearchOpen
        ? createPortal(
            <div
              className="fixed inset-0 z-[999] flex items-center justify-center bg-black p-4"
              onClick={() => setIsSearchOpen(false)}
            >
              <div
                className="w-full max-w-2xl overflow-hidden rounded-[24px] border border-white/20 bg-background/90 shadow-[0_35px_120px_rgba(0,0,0,0.55)]"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="border-b border-border/70 bg-gradient-to-b from-muted/50 to-transparent px-4 pb-3 pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                      {t("sidebar.spotlight")}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsSearchOpen(false)}
                      className="inline-flex size-7 items-center justify-center rounded-md border border-border bg-background/80 text-muted-foreground hover:text-foreground"
                    >
                      <XIcon className="size-3.5" />
                    </button>
                  </div>
                  <div className="relative rounded-xl">
                    <GlowingEffect
                      blur={0}
                      borderWidth={1}
                      spread={56}
                      glow={true}
                      disabled={false}
                      proximity={48}
                      inactiveZone={0.28}
                      effectColor="#6b7280"
                    />
                    <div className="relative z-10 flex items-center gap-2 rounded-xl border border-zinc-600 bg-zinc-800 px-3 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset]">
                      <MagnifyingGlassIcon className="size-4 text-zinc-400" />
                      <Input
                        ref={searchInputRef}
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={t("sidebar.searchPlaceholder")}
                        className="h-11 border-0 bg-transparent px-0 text-sm text-zinc-200 shadow-none placeholder:text-zinc-400 focus-visible:ring-0 dark:bg-transparent"
                      />
                    </div>
                  </div>
                </div>
                <div
                  ref={resultsRef}
                  className="no-scrollbar max-h-[55vh] overflow-y-auto p-2"
                >
                  <div className="px-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {t("sections.category")}
                  </div>
                  {categoryResults.length ? (
                    categoryResults.map((item) => {
                      const resultIndex = filteredResults.findIndex(
                        (entry) => entry.key === item.key
                      )
                      const isActive = resultIndex === selectedIndex
                      return (
                        <a
                          key={item.key}
                          href={item.url}
                          data-result-index={resultIndex}
                          onClick={(event) => {
                            event.preventDefault()
                            openResult(item)
                          }}
                          className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                            isActive ? "bg-muted" : "hover:bg-muted/60"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex size-7 items-center justify-center rounded-lg border border-border bg-background/80 text-muted-foreground">
                              {item.icon}
                            </div>
                            <div className="flex flex-col">
                              <span>{item.title}</span>
                              <span className="text-[11px] text-muted-foreground">
                                {item.subtitle}
                              </span>
                            </div>
                          </div>
                          <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
                        </a>
                      )
                    })
                  ) : (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
                      {t("sidebar.noCategoryFound")}
                    </div>
                  )}

                  <div className="mt-2 px-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {t("sections.collection")}
                  </div>
                  {collectionResults.length ? (
                    collectionResults.map((item) => {
                      const resultIndex = filteredResults.findIndex(
                        (entry) => entry.key === item.key
                      )
                      const isActive = resultIndex === selectedIndex
                      return (
                        <a
                          key={item.key}
                          href={item.url}
                          data-result-index={resultIndex}
                          onClick={(event) => {
                            event.preventDefault()
                            openResult(item)
                          }}
                          className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                            isActive ? "bg-muted" : "hover:bg-muted/60"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex size-7 items-center justify-center rounded-lg border border-border bg-background/80 text-muted-foreground">
                              {item.icon}
                            </div>
                            <div className="flex flex-col">
                              <span>{item.title}</span>
                              <span className="text-[11px] text-muted-foreground">
                                {item.subtitle}
                              </span>
                            </div>
                          </div>
                          <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
                        </a>
                      )
                    })
                  ) : (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
                      {t("sidebar.noCollectionFound")}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-border/70 bg-muted/20 px-4 py-2 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <kbd className="rounded border border-border bg-background px-1.5 py-0.5">
                      ↑
                    </kbd>
                    <kbd className="rounded border border-border bg-background px-1.5 py-0.5">
                      ↓
                    </kbd>
                    {t("sidebar.navigate")}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <kbd className="rounded border border-border bg-background px-1.5 py-0.5">
                      Enter
                    </kbd>
                    {t("sidebar.open")}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <kbd className="rounded border border-border bg-background px-1.5 py-0.5">
                      Esc
                    </kbd>
                    {t("sidebar.close")}
                  </span>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </Sidebar>
  )
}
