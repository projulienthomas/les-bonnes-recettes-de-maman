"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import {
  formatScaledIngredient,
  getServingsFactor,
  MAX_REFERENCE_SERVINGS,
  MIN_REFERENCE_SERVINGS,
  parseSelectedServings,
} from "@/lib/recipe-servings";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import type { Recipe } from "./types";

type RecipeIngredientsPanelProps = {
  locale: Locale;
  dict: Dictionary;
  recipe: Recipe;
  selectedServings?: number;
  onSelectedServingsChange: (servings: number) => void;
};

export function RecipeIngredientsPanel({
  locale,
  dict,
  recipe,
  selectedServings,
  onSelectedServingsChange,
}: RecipeIngredientsPanelProps) {
  const factor = getServingsFactor(recipe.referenceServings, selectedServings);
  const ingredients = (
    <ul className="divide-y divide-border">
      {recipe.ingredients.map((ingredient, index) => (
        <li
          key={`${ingredient.name}-${ingredient.unit}-${index}`}
          className="flex items-baseline justify-between gap-4 py-3"
        >
          <span data-ingredient-name className="min-w-0 font-semibold text-foreground first-letter:uppercase">
            {ingredient.name}
            {ingredient.notes ? (
              <span className="mt-0.5 block text-sm font-medium italic text-muted-foreground">
                {ingredient.notes}
              </span>
            ) : null}
          </span>
          <span className="max-w-[45%] text-end font-bold text-muted-foreground tabular-nums">
            {formatScaledIngredient(ingredient, factor, locale)}
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <aside className="w-full">
      <div data-ingredients-layout="mobile" className="lg:hidden">
        <div className="rounded-2xl bg-card px-4 shadow-[var(--shadow-card)]">
          <Accordion defaultValue={["ingredients"]}>
            <AccordionItem value="ingredients">
              <AccordionTrigger className="items-center py-3 hover:no-underline">
                <span className="flex min-w-0 flex-1 items-center justify-between gap-3 pr-2">
                  <span className="type-content-title text-foreground">{dict.recipeDetail.ingredients}</span>
                  <YieldLabel value={recipe.yieldLabel} />
                </span>
              </AccordionTrigger>
              <AccordionContent>
                {recipe.referenceServings && selectedServings ? (
                  <ServingsSelector
                    dict={dict}
                    referenceServings={recipe.referenceServings}
                    value={selectedServings}
                    onChange={onSelectedServingsChange}
                    className="border-t border-border py-3"
                  />
                ) : null}
                <div className="border-t border-border">
                  {ingredients}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <div data-ingredients-layout="desktop" className="hidden rounded-2xl bg-card p-6 shadow-[var(--shadow-card)] lg:block lg:p-7">
        <div className="grid justify-items-start gap-3 border-b border-border pb-4">
          <h2 className="type-content-title text-foreground">{dict.recipeDetail.ingredients}</h2>
          <YieldLabel value={recipe.yieldLabel} />
        </div>
        {recipe.referenceServings && selectedServings ? (
          <ServingsSelector
            dict={dict}
            referenceServings={recipe.referenceServings}
            value={selectedServings}
            onChange={onSelectedServingsChange}
            className="border-b border-border py-4"
          />
        ) : null}
        {ingredients}
        {recipe.totalTime ? (
          <p className="type-label mt-6 border-t border-border pt-4 text-muted-foreground tabular-nums">
            {dict.recipeDetail.totalTime} · {recipe.totalTime}
          </p>
        ) : null}
      </div>
    </aside>
  );
}

function ServingsSelector({
  dict,
  referenceServings,
  value,
  onChange,
  className,
}: {
  dict: Dictionary;
  referenceServings: number;
  value: number;
  onChange: (value: number) => void;
  className?: string;
}) {
  const isDefault = value === referenceServings;
  const unit = value === 1
    ? dict.recipeDetail.servingSingular
    : dict.recipeDetail.servingPlural;

  // Typing edits a local draft; the value is only validated and clamped when
  // the cook leaves the field or presses Enter, so "1" on the way to "12"
  // never gets corrected mid-typing.
  const [draft, setDraft] = useState<string | null>(null);

  function commitDraft() {
    if (draft === null) return;
    setDraft(null);
    const parsed = parseSelectedServings(draft);
    if (parsed !== null) {
      commit(parsed);
      return;
    }
    if (/^\d+$/.test(draft)) {
      commit(Math.min(MAX_REFERENCE_SERVINGS, Math.max(MIN_REFERENCE_SERVINGS, Number(draft))));
    }
  }

  function commit(next: number) {
    onChange(next);
  }

  return (
    <div className={`grid gap-2 ${className ?? ""}`}>
      <div data-servings-selector className="grid w-full grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-stretch rounded-2xl bg-muted p-1 shadow-[var(--shadow-border)]">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 rounded-xl transition-[scale,background-color] active:scale-[0.96]"
          aria-label={dict.recipeDetail.decreaseServings}
          disabled={value <= MIN_REFERENCE_SERVINGS}
          onClick={() => commit(value - 1)}
        >
          <Minus />
        </Button>
        <label className="flex min-w-0 cursor-text flex-col items-center justify-center px-2 text-center font-bold tabular-nums">
          <span className="flex min-w-0 items-baseline justify-center gap-1.5 whitespace-nowrap">
            <span className="sr-only">{dict.recipeDetail.servingsLabel}</span>
            <input
              aria-label={dict.recipeDetail.servingsLabel}
              type="number"
              inputMode="numeric"
              min={MIN_REFERENCE_SERVINGS}
              max={MAX_REFERENCE_SERVINGS}
              enterKeyHint="done"
              value={draft ?? String(value)}
              onChange={(event) => setDraft(event.currentTarget.value)}
              onBlur={commitDraft}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                commitDraft();
              }}
              className="w-8 bg-transparent text-center text-base outline-none"
            />
            <span
              className="truncate text-sm text-muted-foreground"
              title={unit}
            >
              {unit}
            </span>
          </span>
          <span
            aria-hidden={isDefault ? undefined : true}
            className={`whitespace-nowrap text-xs font-semibold text-primary ${isDefault ? "" : "invisible"}`}
          >
            {dict.recipeDetail.defaultServings}
          </span>
        </label>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 rounded-xl transition-[scale,background-color] active:scale-[0.96]"
          aria-label={dict.recipeDetail.increaseServings}
          disabled={value >= MAX_REFERENCE_SERVINGS}
          onClick={() => commit(value + 1)}
        >
          <Plus />
        </Button>
      </div>
    </div>
  );
}

function YieldLabel({ value }: { value: string }) {
  return value ? (
    <span data-yield-label className="min-w-0 text-end text-balance rounded-full bg-secondary px-2.5 py-0.5 text-sm font-semibold text-secondary-foreground tabular-nums">
      {value}
    </span>
  ) : null;
}
