import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import faviconUrl from "@/assets/logo.png?url";
import { Navbar } from "@/components/survives/Navbar";
import { AmbientBackground } from "@/components/survives/AmbientBackground";
import { TokenTicker } from "@/components/survives/TokenTicker";
import { TopBar } from "@/components/survives/TopBar";
import { LanguageProvider } from "@/lib/i18n";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Survives.fun — 48 Enter. One Survives." },
      { name: "description", content: "The Home of Survival Tokens. World Cup 2026 onchain survival market on Solana." },
      { name: "author", content: "Survives.fun" },
      { property: "og:title", content: "Survives.fun — 48 Enter. One Survives." },
      { property: "og:description", content: "The Home of Survival Tokens. World Cup 2026 onchain survival market on Solana." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@SurvivesFun" },
      { name: "twitter:title", content: "Survives.fun — 48 Enter. One Survives." },
      { name: "twitter:description", content: "The Home of Survival Tokens. World Cup 2026 onchain survival market on Solana." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/afe68ccc-d2a3-499e-99c4-4add6f7aad76/id-preview-ed30167d--587d8533-2088-48bf-95f4-49b23fb9d69e.lovable.app-1779143235487.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/afe68ccc-d2a3-499e-99c4-4add6f7aad76/id-preview-ed30167d--587d8533-2088-48bf-95f4-49b23fb9d69e.lovable.app-1779143235487.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/png", href: faviconUrl },
      { rel: "shortcut icon", type: "image/png", href: faviconUrl },
      { rel: "apple-touch-icon", href: faviconUrl },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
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
  const { location } = useRouterState();
  const [navCollapsed, setNavCollapsed] = useState(false);
  const sidebarOffset = navCollapsed ? "lg:left-[72px]" : "lg:left-[220px]";

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
      <div className="relative h-screen w-screen overflow-hidden bg-background text-foreground noise">
        <AmbientBackground />
        <Navbar collapsed={navCollapsed} onCollapsedChange={setNavCollapsed} />
        <div className={`absolute left-0 right-0 top-0 z-40 transition-[left] duration-300 ${sidebarOffset}`}>
          <TopBar />
          <TokenTicker />
        </div>
        <main className={`absolute inset-0 pt-[84px] transition-[left] duration-300 ${sidebarOffset}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
