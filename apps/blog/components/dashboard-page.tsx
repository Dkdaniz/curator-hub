"use client"

import { useEffect, useState } from "react"

import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@repo/ui/breadcrumb"
import { Separator } from "@repo/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "./sidebar"
import {
  curatedByCategory,
  defaultHash,
  menuTrailByHash,
  type CuratedItem,
} from "@/lib/curation-data"
import { GlowingEffect } from "@repo/ui/glowing-effect"
import { MegaphoneIcon, SparkleIcon, StarIcon } from "@phosphor-icons/react"

function Badge({
  label,
  variant,
}: {
  label: string
  variant: "highlight" | "new" | "sponsored"
}) {
  if (variant === "highlight") {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-300/70 bg-emerald-100 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200">
        <StarIcon className="size-3" />
        {label}
      </span>
    )
  }

  if (variant === "new") {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg border border-[#304DEB]/70 bg-[#304DEB]/12 px-2.5 py-1 text-[11px] font-medium text-[#304DEB] dark:border-[#304DEB]/55 dark:bg-[#304DEB]/24 dark:text-[#8DA2FF]">
        <SparkleIcon className="size-3" />
        {label}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-yellow-300/70 bg-yellow-100 px-2.5 py-1 text-[11px] font-medium text-yellow-700 dark:border-yellow-500/40 dark:bg-yellow-500/15 dark:text-yellow-200">
      <MegaphoneIcon className="size-3" />
      {label}
    </span>
  )
}

const glowByBadgeVariant: Record<
  "new" | "highlight" | "sponsored",
  { color: string; spread: number; borderWidth: number }
> = {
  new: { color: "#304DEB", spread: 80, borderWidth: 3 },
  highlight: { color: "#22c55e", spread: 72, borderWidth: 2.5 },
  sponsored: { color: "#eab308", spread: 68, borderWidth: 2.5 },
}

const defaultIceGlow = { color: "#7dd3fc", spread: 72, borderWidth: 2.5 }

export function DashboardPage() {
  const [activeHash, setActiveHash] = useState(defaultHash)
  const [selectedItem, setSelectedItem] = useState<{
    item: CuratedItem
    index: number
  } | null>(null)

  useEffect(() => {
    const updateHash = () => {
      const hash = window.location.hash.replace("#", "")
      setActiveHash(hash || defaultHash)
    }

    updateHash()
    window.addEventListener("hashchange", updateHash)
    return () => window.removeEventListener("hashchange", updateHash)
  }, [])

  useEffect(() => {
    setSelectedItem(null)
  }, [activeHash])

  const activeCategory =
    curatedByCategory[activeHash] ?? curatedByCategory[defaultHash]
  const activeTrail =
    menuTrailByHash[activeHash] ?? menuTrailByHash[defaultHash]
  const breadcrumbLabel = selectedItem?.item.name ?? activeTrail.label
  const detailAuthor =
    selectedItem?.item.author ?? `Equipe ${activeCategory.title}`
  const detailWebsite = selectedItem?.item.website ?? "#"
  const detailLongDescription =
    selectedItem?.item.fullDescription ??
    `${selectedItem?.item.name} ajuda times a selecionar e operar melhor suas ferramentas, com foco em performance, usabilidade e integração no dia a dia. A plataforma reúne recursos práticos para acelerar decisões, reduzir fricção na operação e manter consistência no stack da equipe.`
  const recommendedItems = (() => {
    const targetSize = 4
    const selectedName = selectedItem?.item.name

    const fromCurrentCategory = activeCategory.items.filter(
      (item) => item.name !== selectedName
    )

    const fromOtherCategories = Object.entries(curatedByCategory)
      .filter(([key]) => key !== activeHash)
      .flatMap(([, category]) => category.items)
      .filter(
        (item) =>
          item.name !== selectedName &&
          !fromCurrentCategory.some((current) => current.name === item.name)
      )

    return [...fromCurrentCategory, ...fromOtherCategories].slice(0, targetSize)
  })()

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href={`#${activeHash}`}>
                    {activeTrail.section}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{breadcrumbLabel}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-4 pt-0">
          <section className="space-y-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                {activeCategory.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {activeCategory.subtitle}
              </p>
            </div>
            {selectedItem ? (
              <section className="mx-auto w-full max-w-2xl space-y-8">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs hover:bg-accent"
                >
                  ← Go back
                </button>

                <div className="rounded-2xl border border-border/80 bg-card/70 p-4 shadow-sm">
                  <div
                    className="mb-4 h-36 rounded-xl border border-white/20"
                    style={{
                      background:
                        selectedItem.index % 3 === 0
                          ? "linear-gradient(135deg, #0ea5e9 0%, #2563eb 45%, #a5f3fc 100%)"
                          : selectedItem.index % 3 === 1
                            ? "linear-gradient(135deg, #a78bfa 0%, #6366f1 45%, #22d3ee 100%)"
                            : "linear-gradient(135deg, #22d3ee 0%, #60a5fa 50%, #93c5fd 100%)",
                    }}
                  />

                  <div className="mb-3 space-y-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="size-11 rounded-lg border border-white/20"
                        style={{
                          background:
                            "linear-gradient(135deg, #a78bfa 0%, #6366f1 45%, #22d3ee 100%)",
                        }}
                      />
                      <h3 className="text-3xl font-semibold tracking-tight">
                        {selectedItem.item.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={detailWebsite}
                        className="rounded-md border border-border bg-background px-3 py-1.5 text-xs hover:bg-accent"
                      >
                        Visit Website
                      </a>
                      <span className="rounded-md border border-border bg-background px-3 py-1.5 text-xs text-yellow-500">
                        ★★★★★
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {selectedItem.item.description}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {detailLongDescription}
                  </p>

                  <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-background p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold">
                        {detailAuthor
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Founded by
                        </p>
                        <p className="text-sm font-medium">{detailAuthor}</p>
                      </div>
                    </div>
                    <button className="rounded-md border border-sky-300/70 bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-200">
                      Follow
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="mb-3 text-sm font-semibold">Recommended</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {recommendedItems.map((item, index) => (
                      <button
                        type="button"
                        key={item.name}
                        onClick={() => setSelectedItem({ item, index })}
                        className="rounded-xl border border-border/80 bg-card/70 p-3 text-left transition-colors hover:bg-card"
                      >
                        <div
                          className="mb-3 size-9 rounded-lg border border-white/20"
                          style={{
                            background:
                              index % 2 === 0
                                ? "linear-gradient(135deg, #fb7185 0%, #f472b6 45%, #fbcfe8 100%)"
                                : "linear-gradient(135deg, #a78bfa 0%, #6366f1 45%, #22d3ee 100%)",
                          }}
                        />
                        <p className="text-sm font-semibold">{item.name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-border/80 bg-card/70 p-4 shadow-sm">
                  <h4 className="text-2xl font-semibold tracking-tight">
                    Subscribe to our newsletter 🤩
                  </h4>
                  <p className="mt-2 text-sm text-muted-foreground">
                    We regularly list new indie products & makers. Get them in
                    your inbox!
                  </p>
                  <div className="mt-4 flex items-center rounded-full border border-border bg-background p-1">
                    <input
                      type="email"
                      placeholder="name@email.com"
                      className="h-10 flex-1 rounded-full border-0 bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground"
                    />
                    <button className="h-10 rounded-full bg-foreground px-5 text-sm font-medium text-background">
                      Submit
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {activeCategory.items.map((item, index) => {
                  const glowConfig = item.badge
                    ? glowByBadgeVariant[item.badge.variant]
                    : defaultIceGlow

                  const card = (
                    <button
                      type="button"
                      onClick={() => setSelectedItem({ item, index })}
                      className="relative z-10 h-full w-full rounded-2xl border border-border/80 bg-card/70 p-3.5 text-left shadow-sm transition-colors hover:bg-card"
                    >
                      <div className="mb-4 flex items-start justify-between gap-2">
                        <div
                          className="size-10 rounded-lg border border-white/20"
                          style={{
                            background:
                              index % 3 === 0
                                ? "linear-gradient(135deg, #fb7185 0%, #f472b6 45%, #fbcfe8 100%)"
                                : index % 3 === 1
                                  ? "linear-gradient(135deg, #a78bfa 0%, #6366f1 45%, #22d3ee 100%)"
                                  : "linear-gradient(135deg, #60a5fa 0%, #a78bfa 50%, #f472b6 100%)",
                          }}
                        />
                        {item.badge ? (
                          <Badge
                            label={item.badge.label}
                            variant={item.badge.variant}
                          />
                        ) : null}
                      </div>
                      <h3 className="text-xl font-semibold tracking-tight">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </button>
                  )

                  return (
                    <div
                      key={`${activeCategory.title}-${item.name}`}
                      className="relative h-full rounded-2xl"
                    >
                      <GlowingEffect
                        blur={0}
                        borderWidth={glowConfig.borderWidth}
                        spread={glowConfig.spread}
                        glow={true}
                        disabled={false}
                        proximity={64}
                        inactiveZone={0.01}
                        effectColor={glowConfig.color}
                      />
                      {card}
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
