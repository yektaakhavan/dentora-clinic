import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { Toaster } from "@/components/ui/sonner";
import { DEFAULT_LOCALE, LOCALE_META, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/context";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

import appCss from "../styles.css?url";

function useCurrentLocale(): Locale {
  const segment = useRouterState({ select: (s) => s.location.pathname.split("/")[1] });
  return isLocale(segment) ? segment : DEFAULT_LOCALE;
}

function NotFoundComponent() {
  const locale = useCurrentLocale();
  const m = getMessages(locale);
  return (
    <main
      dir={LOCALE_META[locale].dir}
      className="flex min-h-screen items-center justify-center bg-background px-4"
    >
      <div className="max-w-md text-center">
        <p className="font-display text-7xl text-primary">404</p>
        <h1 className="mt-4 text-2xl text-foreground">{m.notFound.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{m.notFound.body}</p>
        <a
          href={`/${locale}`}
          className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          {m.notFound.home}
        </a>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const locale = useCurrentLocale();
  const m = getMessages(locale);
  useEffect(() => {
  }, [error]);

  return (
    <main
      dir={LOCALE_META[locale].dir}
      className="flex min-h-screen items-center justify-center bg-background px-4"
    >
      <div className="max-w-md text-center">
        <h1 className="text-xl text-foreground">{m.errors.SERVER}</h1>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            {m.common.retry}
          </button>
          <a
            href={`/${locale}`}
            className="inline-flex h-11 items-center rounded-full border border-input bg-card px-5 text-sm font-semibold text-foreground"
          >
            {m.notFound.home}
          </a>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#147D83" },
      { title: "DENTORA — Modern Dental Care" },
      { property: "og:site_name", content: "DENTORA" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Vazirmatn:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const locale = useCurrentLocale();
  return (
    <html lang={locale} dir={LOCALE_META[locale].dir} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const locale = useCurrentLocale();

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster
        position={LOCALE_META[locale].dir === "rtl" ? "bottom-left" : "bottom-right"}
        dir={LOCALE_META[locale].dir}
      />
    </QueryClientProvider>
  );
}
