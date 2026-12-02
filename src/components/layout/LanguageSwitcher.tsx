import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Languages } from "lucide-react";

import { swapLocaleInPath } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

/** Switches language while staying on the equivalent page (path + query kept). */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, m } = useI18n();
  const navigate = useNavigate();
  const href = useRouterState({ select: (s) => s.location.href });
  const target = locale === "en" ? "fa" : "en";
  const nextHref = swapLocaleInPath(href, target);

  return (
    <a
      href={nextHref}
      hrefLang={target}
      aria-label={m.language.switchToLabel}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        void navigate({ href: nextHref, resetScroll: false });
      }}
      className={cn(
        "inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted",
        className,
      )}
      data-testid="language-switch"
    >
      <Languages className="size-4" aria-hidden="true" />
      <span lang={target}>{m.language.switchTo}</span>
    </a>
  );
}
