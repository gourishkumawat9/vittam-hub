"use client";

import { Check } from "../../icons";
import type { IconComponent } from "../../icons";
import { cn } from "../../lib/cn";

export interface RadioCardOption {
  value: string;
  icon?: IconComponent;
  emoji?: string;
  title: string;
  description?: string;
  benefits?: string[];
  /** A short label in the card's corner, such as "Opens soon". */
  badge?: string;
}

interface RadioCardGroupProps {
  options: RadioCardOption[];
  value: string | string[];
  onChange: (value: string) => void;
  multiple?: boolean;
  columns?: 1 | 2 | 3 | 4;
  name?: string;
}

/** Big, premium selectable cards — used for account-type selection and any other "pick one (or more) from a rich set of options" step. */
export function RadioCardGroup({ options, value, onChange, multiple = false, columns = 2, name }: RadioCardGroupProps) {
  const selectedValues = Array.isArray(value) ? value : [value];

  const columnClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  }[columns];

  return (
    <div role={multiple ? "group" : "radiogroup"} className={cn("grid gap-2 sm:gap-4", columnClass)}>
      {options.map((option) => {
        const isSelected = selectedValues.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={isSelected}
            name={name}
            onClick={() => onChange(option.value)}
            className={cn(
              // A compact row on a phone, so a long list stays on about one screen; a card from there up.
              "relative flex items-start gap-4 rounded-card border-2 bg-surface p-4 text-left shadow-sm transition-all hover:shadow-md sm:flex-col sm:p-6",
              isSelected ? "border-brand-primary ring-2 ring-brand-primary/20" : "border-border",
            )}
          >
            {(option.icon || option.emoji) && (
              <span className="shrink-0 text-xl text-brand-700 dark:text-brand-300">
                {option.icon ? <option.icon className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" /> : option.emoji}
              </span>
            )}
            {isSelected ? (
              <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-brand-primary">
                <Check className="h-3.5 w-3.5 text-white" />
              </span>
            ) : (
              option.badge && (
                <span className="absolute right-4 top-4 rounded-md border border-border bg-background-secondary px-2 py-0.5 text-xs font-medium text-text-secondary">
                  {option.badge}
                </span>
              )
            )}

            <div className={cn("min-w-0", option.badge && "max-sm:pr-20")}>
              <h3 className="font-heading text-base font-semibold text-text-primary">{option.title}</h3>
              {option.description && <p className="mt-1 text-sm text-text-secondary">{option.description}</p>}
            </div>

            {option.benefits && option.benefits.length > 0 && (
              <ul className="flex flex-col gap-1.5 border-t border-border pt-4">
                {option.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2 text-xs text-text-secondary">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden="true" />
                    {benefit}
                  </li>
                ))}
              </ul>
            )}
          </button>
        );
      })}
    </div>
  );
}
