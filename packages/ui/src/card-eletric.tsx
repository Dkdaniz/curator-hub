"use client";

import * as React from "react";

import { cn } from "../utils";
import { Button } from "./button";
import { SparkleIcon } from "@phosphor-icons/react/dist/icons/Sparkle";
import { CheckIcon } from "@phosphor-icons/react/dist/icons/Check";

type FeatureItem =
  | string
  | {
      label: string;
      hint?: string;
    };

export interface FeaturedPricingCardProps {
  title: string;
  price: string | number;
  priceSuffix?: string;
  description: string;
  features: FeatureItem[];
  ctaLabel: string;
  highlighted?: boolean;
  className?: string;
  onCtaClick?: () => void;
  ctaHref?: string;
}

export interface CardEletricFrameProps {
  children: React.ReactNode;
  className?: string;
}

function normalizeFeature(feature: FeatureItem) {
  return typeof feature === "string" ? { label: feature } : feature;
}

export function CardEletricFrame({
  children,
  className,
}: CardEletricFrameProps) {
  return <div className={cn("h-full", className)}>{children}</div>;
}

export function FeaturedPricingCard({
  title,
  price,
  priceSuffix = "/monthly",
  description,
  features,
  ctaLabel,
  highlighted = false,
  className,
  onCtaClick,
  ctaHref,
}: FeaturedPricingCardProps) {
  return (
    <div
      className={cn(
        "h-full rounded-2xl border border-border/80 bg-card/70 p-6 shadow-sm transition-colors hover:bg-card",
        className,
      )}
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          {highlighted ? (
            <span className="mb-2 inline-flex h-6 items-center rounded-full border border-white/10 bg-white/5 px-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Featured
            </span>
          ) : null}
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h3>
        </div>
        {highlighted ? (
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted-foreground">
            <SparkleIcon className="h-4 w-4" />
          </div>
        ) : null}
      </div>

      <div className="mb-5">
        <div className="flex items-end gap-2">
          <span className="text-5xl leading-none font-semibold tracking-tight text-foreground sm:text-6xl">
            {typeof price === "number" ? `$${price}` : price}
          </span>
          {priceSuffix ? (
            <span className="mb-1 text-sm font-medium text-muted-foreground sm:text-base">
              {priceSuffix}
            </span>
          ) : null}
        </div>
        <p className="mt-4 max-w-[28ch] text-sm leading-6 text-muted-foreground sm:text-[15px]">
          {description}
        </p>
      </div>

      <div className="mb-7 h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />

      <ul className="mb-8 space-y-3.5">
        {features.map((feature, index) => {
          const item = normalizeFeature(feature);
          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-start gap-3"
            >
              <span className="mt-[3px] inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.045] text-muted-foreground">
                <CheckIcon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <span className="text-sm font-medium text-foreground sm:text-[15px]">
                  {item.label}
                </span>
                {item.hint ? (
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {item.hint}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto">
        {ctaHref ? (
          <Button asChild size="lg" className="h-12 w-full rounded-full">
            <a href={ctaHref}>{ctaLabel}</a>
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={onCtaClick}
            className="h-12 w-full rounded-full"
          >
            {ctaLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
