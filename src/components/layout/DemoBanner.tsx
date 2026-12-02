import { Info } from "lucide-react";

import { useI18n } from "@/lib/i18n/context";

export function DemoBanner() {
  const { m } = useI18n();
  return (
    <div role="note" className="bg-brand-soft text-brand-soft-foreground">
      <p className="container-page flex items-center justify-center gap-2 py-2 text-center text-xs font-medium sm:text-[0.8125rem]">
        <Info className="size-3.5 shrink-0" aria-hidden="true" />
        {m.demo.banner}
      </p>
    </div>
  );
}
