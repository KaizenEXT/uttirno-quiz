"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { PiCaretDown, PiCheck } from "react-icons/pi";

import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  /** Submitted with the form through a hidden input. */
  name: string;
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}

/**
 * A styled replacement for <select>, matching the form's floating-label inputs. Follows
 * the ARIA "select-only combobox" pattern: a button with role=combobox opens a listbox;
 * arrows/Home/End move, Enter/Space choose, Escape and outside clicks close.
 */
export function CustomSelect({ name, label, options, value, onChange, invalid = false }: CustomSelectProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const openList = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const choose = (index: number) => {
    onChange(options[index].value);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    const moves: Record<string, () => void> = {
      ArrowDown: () => (open ? setActive((i) => Math.min(last, i + 1)) : openList()),
      ArrowUp: () => (open ? setActive((i) => Math.max(0, i - 1)) : openList()),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => (open ? choose(active) : openList()),
      " ": () => (open ? choose(active) : openList()),
      Escape: () => setOpen(false),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  };

  return (
    <div ref={rootRef} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        aria-invalid={invalid}
        aria-label={label}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={cn(
          "flex h-12 w-full items-center justify-between rounded-lg border border-input bg-background px-3 pt-3 text-left font-bengali text-sm outline-none transition",
          "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
          open && "border-ring ring-3 ring-ring/20",
          invalid && "border-destructive",
        )}
      >
        <span>{selected?.label ?? ""}</span>
        <PiCaretDown aria-hidden="true" className={cn("size-4 -translate-y-1.5 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      <span
        className={cn(
          "pointer-events-none absolute left-3 bg-background px-1 font-bengali text-muted-foreground transition-all",
          selected || open ? "top-0 text-xs text-primary" : "top-1/2 -translate-y-1/2 text-sm",
        )}
      >
        {label}
      </span>

      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-lg border border-border bg-card py-1 shadow-xl"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${id}-opt-${index}`}
              role="option"
              aria-selected={option.value === value}
              onPointerEnter={() => setActive(index)}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
              className={cn(
                "flex cursor-pointer items-center justify-between px-3 py-2.5 font-bengali text-sm",
                index === active && "bg-secondary",
                option.value === value && "text-primary",
              )}
            >
              {option.label}
              {option.value === value && <PiCheck aria-hidden="true" className="size-4" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
