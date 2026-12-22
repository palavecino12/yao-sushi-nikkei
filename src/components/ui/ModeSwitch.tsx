"use client";

import { motion, useReducedMotion } from "motion/react";

type ModeSwitchProps<T extends string> = {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Identifica la pastilla animada: tiene que ser distinto en cada selector. */
  layoutId: string;
  disabled?: boolean;
};

/** Selector de dos o más modos, igual en Rolls y en Tablas. */
export function ModeSwitch<T extends string>({
  label,
  options,
  value,
  onChange,
  layoutId,
  disabled = false,
}: ModeSwitchProps<T>) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-vino p-1 shadow-[3px_3px_0_0_var(--color-ink)]"
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={isActive}
            disabled={disabled}
            className={`relative flex min-h-10 cursor-pointer items-center rounded-full px-4 font-display text-lg leading-none transition-colors disabled:cursor-default ${
              isActive ? "text-bordo" : "text-white/85 hover:text-white"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-blush"
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 480, damping: 38 }
                }
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
