import { Link } from "@tanstack/react-router";

import { getServices } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n/context";

import { Logo } from "./Logo";
import { NAV_ITEMS } from "./SiteHeader";

export function SiteFooter() {
  const { locale, m } = useI18n();
  const services = getServices().slice(0, 4);

  return (
    <footer className="mt-24 border-t border-border bg-card">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm space-y-4">
          <Logo />
          <p className="text-sm leading-relaxed text-muted-foreground">{m.footer.rights}</p>
        </div>
        <nav aria-label={m.footer.explore}>
          <h2 className="mb-3 font-sans text-sm font-semibold text-foreground">{m.footer.explore}</h2>
          <ul className="space-y-2 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <Link to={item.to} params={{ locale }} className="text-muted-foreground hover:text-primary">
                  {m.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={m.footer.patients}>
          <h2 className="mb-3 font-sans text-sm font-semibold text-foreground">{m.footer.patients}</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/$locale/booking" params={{ locale }} className="text-muted-foreground hover:text-primary">
                {m.common.bookAppointment}
              </Link>
            </li>
            <li>
              <Link to="/$locale/appointments" params={{ locale }} className="text-muted-foreground hover:text-primary">
                {m.nav.manage}
              </Link>
            </li>
            {services.map((s) => (
              <li key={s.id}>
                <Link
                  to="/$locale/services/$slug"
                  params={{ locale, slug: s.slug }}
                  className="text-muted-foreground hover:text-primary"
                >
                  {s.name[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="container-page py-5 text-xs text-muted-foreground">
          © {new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", { useGrouping: false }).format(new Date().getFullYear())} {m.meta.siteName}
        </p>
      </div>
    </footer>
  );
}
