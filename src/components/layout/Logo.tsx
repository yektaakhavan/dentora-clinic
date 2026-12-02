import { Link } from "@tanstack/react-router";

import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="10" className="fill-primary" />
      <path
        d="M11.6 8.5c-2.6 0-4.4 2-4.4 4.9 0 3 1.2 4.9 2 8.8.4 1.9 1 3.3 2.1 3.3 1.2 0 1.5-1.9 2-4.1.4-1.6 1-2.4 2.7-2.4s2.3.8 2.7 2.4c.5 2.2.8 4.1 2 4.1 1.1 0 1.7-1.4 2.1-3.3.8-3.9 2-5.8 2-8.8 0-2.9-1.8-4.9-4.4-4.9-1.8 0-2.9 1-4.4 1s-2.6-1-4.4-1Z"
        className="fill-primary-foreground"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  const { locale, m } = useI18n();
  return (
    <Link
      to="/$locale"
      params={{ locale }}
      className={cn("group inline-flex items-center gap-2.5 rounded-lg", className)}
      aria-label={`${m.meta.siteName} — ${m.common.home}`}
    >
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-semibold tracking-[0.14em] text-foreground rtl:tracking-normal">
          {m.meta.siteName}
        </span>
        <span className="mt-1 text-[0.625rem] font-medium uppercase tracking-[0.2em] text-muted-foreground rtl:text-[0.6875rem] rtl:normal-case rtl:tracking-normal">
          {m.meta.tagline}
        </span>
      </span>
    </Link>
  );
}
