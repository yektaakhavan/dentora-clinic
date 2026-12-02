import { Link } from "@tanstack/react-router";
import { CalendarCheck, Menu } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useI18n } from "@/lib/i18n/context";

import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export const NAV_ITEMS = [
  { to: "/$locale/services", key: "services" },
  { to: "/$locale/doctors", key: "doctors" },
  { to: "/$locale/about", key: "about" },
  { to: "/$locale/contact", key: "contact" },
] as const;

const navLinkClass =
  "relative rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:after:absolute data-[status=active]:after:inset-x-3 data-[status=active]:after:-bottom-0.5 data-[status=active]:after:h-0.5 data-[status=active]:after:rounded-full data-[status=active]:after:bg-primary";

export function SiteHeader() {
  const { locale, m } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="container-page flex h-16 items-center gap-3 md:h-[4.5rem]">
        <Logo />
        <nav aria-label={m.common.primaryNav} className="ms-6 hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link key={item.key} to={item.to} params={{ locale }} className={navLinkClass}>
              {m.nav[item.key]}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-0.5">
          <Link
            to="/$locale/appointments"
            params={{ locale }}
            className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground md:inline-flex"
          >
            {m.nav.manage}
          </Link>
          <LanguageSwitcher />
          <ThemeToggle />
          <Button asChild className="ms-1 hidden sm:inline-flex">
            <Link to="/$locale/booking" params={{ locale }}>
              <CalendarCheck />
              {m.common.bookAppointment}
            </Link>
          </Button>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}

export function MobileNav() {
  const { locale, dir, m } = useI18n();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label={m.common.openMenu}>
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent
        side={dir === "rtl" ? "left" : "right"}
        dir={dir}
        className="flex w-[min(22rem,88vw)] flex-col gap-6 border-border bg-card"
      >
        <SheetHeader className="text-start">
          <SheetTitle className="font-display text-xl">{m.common.menu}</SheetTitle>
          <SheetDescription className="sr-only">{m.meta.tagline}</SheetDescription>
        </SheetHeader>
        <nav aria-label={m.common.primaryNav} className="flex flex-col">
          {[...NAV_ITEMS, { to: "/$locale/appointments", key: "manage" } as const].map((item) => (
            <Link
              key={item.key}
              to={item.to}
              params={{ locale }}
              onClick={close}
              className="rounded-xl px-3 py-3.5 text-base font-medium text-foreground transition-colors hover:bg-muted data-[status=active]:bg-brand-soft data-[status=active]:text-brand-soft-foreground"
            >
              {m.nav[item.key]}
            </Link>
          ))}
        </nav>
        <Button asChild size="lg" className="mt-auto">
          <Link to="/$locale/booking" params={{ locale }} onClick={close}>
            <CalendarCheck />
            {m.common.bookAppointment}
          </Link>
        </Button>
      </SheetContent>
    </Sheet>
  );
}
