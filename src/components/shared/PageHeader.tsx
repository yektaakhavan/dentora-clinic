import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("container-page pt-12 pb-10 md:pt-16 md:pb-12", className)}>
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      <h1 className="max-w-3xl text-4xl leading-[1.08] text-foreground md:text-5xl">{title}</h1>
      {lead ? <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{lead}</p> : null}
      {children}
    </header>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
  id,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h2 id={id} className="text-3xl leading-tight text-foreground md:text-[2.5rem]">
          {title}
        </h2>
        {lead ? <p className="mt-3 text-base leading-relaxed text-muted-foreground">{lead}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function SampleTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-input px-2.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground">
      {children}
    </span>
  );
}
