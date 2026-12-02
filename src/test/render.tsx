import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRootRoute, createRouter } from "@tanstack/react-router";
import { render } from "@testing-library/react";
import type { ReactNode } from "react";

import { BookingApiContext, type BookingApi } from "@/features/booking/api";
import type { Locale } from "@/lib/i18n/config";
import { I18nProvider } from "@/lib/i18n/context";

/** Renders UI inside router, query client, i18n and an injectable booking API. */
export async function renderWithProviders(ui: ReactNode, opts: { locale?: Locale; api?: BookingApi } = {}) {
  const locale = opts.locale ?? "en";
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const content = (
    <QueryClientProvider client={queryClient}>
      <I18nProvider locale={locale}>
        {opts.api ? <BookingApiContext.Provider value={opts.api}>{ui}</BookingApiContext.Provider> : ui}
      </I18nProvider>
    </QueryClientProvider>
  );
  const rootRoute = createRootRoute({ component: () => content });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: [`/${locale}`] }),
  });
  const result = render(<RouterProvider router={router} />);
  await router.load();
  return result;
}
