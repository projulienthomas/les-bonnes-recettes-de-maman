"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

import type { Dictionary } from "@/i18n/get-dictionary";
import { localeDetails, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";
import { RecipeCreationChooser } from "@/components/recipes/recipe-creation-chooser";

type SiteHeaderProps = {
  locale: Locale;
  dict: Dictionary;
};

export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;

      ticking = true;
      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const isScrollingDown = currentScrollY > lastScrollY;
        const hasEnoughScroll = currentScrollY > 100;

        setIsHeaderHidden(isScrollingDown && hasEnoughScroll);
        setIsHeaderScrolled(hasEnoughScroll);
        lastScrollY = currentScrollY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border/60 transition-[translate,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus-within:translate-y-0",
        isHeaderHidden ? "-translate-y-full" : "translate-y-0",
        isHeaderScrolled
          ? "bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70"
          : "bg-background",
      )}
    >
      <div className="px-3 md:px-5 lg:px-10">
        <div className="mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between gap-4">
          <Link
            href={`/${locale}`}
            className="type-wordmark inline-flex min-h-10 items-center text-foreground"
          >
            {dict.site.wordmark}
          </Link>

          <nav className="type-label hidden items-center gap-8 text-muted-foreground md:flex">
            <Link
              href={`/${locale}#recettes`}
              className="inline-flex min-h-10 items-center transition-colors duration-150 hover:text-primary"
            >
              {dict.nav.recipes}
            </Link>
            <RecipeCreationChooser
              locale={locale}
              dict={dict}
              trigger="header"
            />
          </nav>

          <div className="flex items-center gap-3">
            <Suspense
              fallback={
                <span className="type-label inline-flex min-h-11 items-center gap-1 px-2 text-primary md:min-h-10">
                  {localeDetails[locale].short}
                  <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
                </span>
              }
            >
              <LocaleSwitcher current={locale} />
            </Suspense>
            <span aria-hidden className="h-4 w-px bg-border" />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
