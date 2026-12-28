"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { ChevronDown, Menu, Moon, Package, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { v4 as uuidv4 } from "uuid";

import { LanguageSwitcher } from "./LanguageSwitcher";

const browserLinks = [
  { key: "chromeLink", path: "/" },
  { key: "firefoxLink", path: "/firefox" },
  { key: "edgeLink", path: "/edge" },
  { key: "operaLink", path: "/opera" },
  { key: "safariLink", path: "/safari" },
  { key: "cwsListingLink", path: "/store-listing" },
] as const;

const topLevelLinks = [
  { key: "nextjsLink", path: "/nextjs" },
  { key: "i18nextLink", path: "/i18next" },
  { key: "reactNativeLink", path: "/react-native" },
] as const;

const frontEndLinks = [
  { key: "vueLink", path: "/vue" },
  { key: "reactLink", path: "/react-i18next" },
] as const;

const guidesLinks = [
  { key: "devGuidesLink", path: "/guides" },
  { key: "successCasesLink", path: "/success-cases" },
] as const;

const Header = () => {
  const t = useTranslations("common");
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isBrowserPath = browserLinks.some(({ path }) => pathname === path);
  const isFrontEndPath = frontEndLinks.some(({ path }) => pathname === path);
  const isGuidesPath = pathname.startsWith("/guides") || pathname.startsWith("/success-cases");

  const handleTryItNow = () => {
    const uuid = uuidv4();
    if (pathname === "/nextjs") {
      router.push(`/checkout/nextjs/${uuid}`);
    } else if (
      pathname === "/i18next" ||
      pathname === "/react-i18next" ||
      pathname === "/react-native"
    ) {
      router.push(`/checkout/i18next/${uuid}`);
    } else if (pathname === "/vue") {
      router.push(`/checkout/vue/${uuid}`);
    } else if (pathname === "/store-listing") {
      router.push(`/checkout/browser/${uuid}?tab=store-listing`);
    } else {
      router.push(`/checkout/browser/${uuid}`);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="section-container">
        <div className="flex items-center justify-between h-16">
          {/* Left side: hamburger + logo + desktop nav */}
          <div className="flex items-center gap-3 md:gap-6">
            {/* Mobile hamburger — before logo */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  className="md:hidden p-2 -ml-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  aria-label={t("menuOpen")}
                >
                  <Menu className="w-5 h-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetHeader className="border-b border-border px-4 py-4">
                  <SheetTitle className="flex items-center gap-2 text-base">
                    <Package className="w-4 h-4" />
                    {t("brandName")}
                  </SheetTitle>
                </SheetHeader>

                <nav className="flex flex-col py-2" aria-label={t("mobileNavLabel")}>
                  <span className="px-4 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {t("browserDropdown")}
                  </span>
                  {browserLinks.map(({ key, path }) => (
                    <Link
                      key={path}
                      href={path}
                      onClick={() => setMobileOpen(false)}
                      className={`px-6 py-2.5 text-sm transition-colors ${
                        pathname === path
                          ? "bg-accent text-accent-foreground font-semibold"
                          : "text-foreground hover:bg-accent"
                      }`}
                    >
                      {t(key)}
                    </Link>
                  ))}

                  <div className="mx-4 my-2 h-px bg-border" />

                  {topLevelLinks.map(({ key, path }) => (
                    <Link
                      key={path}
                      href={path}
                      onClick={() => setMobileOpen(false)}
                      className={`px-4 py-2.5 text-sm transition-colors ${
                        pathname === path
                          ? "bg-accent text-accent-foreground font-semibold"
                          : "text-foreground hover:bg-accent"
                      }`}
                    >
                      {t(key)}
                    </Link>
                  ))}

                  <span className="px-4 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {t("frontEndDropdown")}
                  </span>
                  {frontEndLinks.map(({ key, path }) => (
                    <Link
                      key={path}
                      href={path}
                      onClick={() => setMobileOpen(false)}
                      className={`px-6 py-2.5 text-sm transition-colors ${
                        pathname === path
                          ? "bg-accent text-accent-foreground font-semibold"
                          : "text-foreground hover:bg-accent"
                      }`}
                    >
                      {t(key)}
                    </Link>
                  ))}

                  <div className="mx-4 my-2 h-px bg-border" />

                  <span className="px-4 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {t("blogLink")}
                  </span>
                  {guidesLinks.map(({ key, path }) => (
                    <Link
                      key={path}
                      href={path}
                      onClick={() => setMobileOpen(false)}
                      className={`px-6 py-2.5 text-sm transition-colors ${
                        pathname === path
                          ? "bg-accent text-accent-foreground font-semibold"
                          : "text-foreground hover:bg-accent"
                      }`}
                    >
                      {t(key)}
                    </Link>
                  ))}

                  <div className="px-4 pt-4">
                    <Button
                      onClick={() => {
                        setMobileOpen(false);
                        handleTryItNow();
                      }}
                      className="w-full font-medium"
                    >
                      {t("tryItNow")}
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>

            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center group-hover:bg-primary transition-colors">
                <Package className="w-4 h-4 text-background" />
              </div>
              <span className="font-semibold text-lg tracking-tight">{t("brandName")}</span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-4" aria-label={t("mainNavLabel")}>
              {/* Browser dropdown — all links SSR-rendered in the DOM */}
              <div className="group/browser relative">
                <button
                  type="button"
                  className={`flex items-center gap-1 text-sm transition-colors ${
                    isBrowserPath
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  aria-expanded="false"
                  aria-haspopup="true"
                >
                  {t("browserDropdown")}
                  <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover/browser:rotate-180" />
                </button>

                <div
                  className="invisible opacity-0 group-hover/browser:visible group-hover/browser:opacity-100 group-focus-within/browser:visible group-focus-within/browser:opacity-100 absolute left-0 top-full pt-2 transition-all duration-150"
                  role="menu"
                >
                  <div className="min-w-[10rem] rounded-md border bg-popover p-1 shadow-md">
                    {browserLinks.map(({ key, path }) => (
                      <Link
                        key={path}
                        href={path}
                        role="menuitem"
                        className={`block rounded-sm px-3 py-2 text-sm transition-colors ${
                          pathname === path
                            ? "bg-accent text-accent-foreground font-semibold"
                            : "text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        {t(key)}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Front-end dropdown */}
              <div className="group/frontend relative">
                <button
                  type="button"
                  className={`flex items-center gap-1 text-sm transition-colors ${
                    isFrontEndPath
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  aria-expanded="false"
                  aria-haspopup="true"
                >
                  {t("frontEndDropdown")}
                  <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover/frontend:rotate-180" />
                </button>

                <div
                  className="invisible opacity-0 group-hover/frontend:visible group-hover/frontend:opacity-100 group-focus-within/frontend:visible group-focus-within/frontend:opacity-100 absolute left-0 top-full pt-2 transition-all duration-150"
                  role="menu"
                >
                  <div className="min-w-[9rem] rounded-md border bg-popover p-1 shadow-md">
                    {frontEndLinks.map(({ key, path }) => (
                      <Link
                        key={path}
                        href={path}
                        role="menuitem"
                        className={`block rounded-sm px-3 py-2 text-sm transition-colors ${
                          pathname === path
                            ? "bg-accent text-accent-foreground font-semibold"
                            : "text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        {t(key)}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {topLevelLinks.map(({ key, path }) => (
                <Link
                  key={path}
                  href={path}
                  className={`text-sm transition-colors ${
                    pathname === path
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t(key)}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Guides dropdown — all links SSR-rendered in the DOM */}
            <div className="group/guides relative hidden md:block">
              <button
                type="button"
                className={`flex items-center gap-1 text-sm transition-colors ${
                  isGuidesPath
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-expanded="false"
                aria-haspopup="true"
              >
                {t("blogLink")}
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover/guides:rotate-180" />
              </button>

              <div
                className="invisible opacity-0 group-hover/guides:visible group-hover/guides:opacity-100 group-focus-within/guides:visible group-focus-within/guides:opacity-100 absolute right-0 top-full pt-2 transition-all duration-150"
                role="menu"
              >
                <div className="min-w-[11rem] rounded-md border bg-popover p-1 shadow-md">
                  {guidesLinks.map(({ key, path }) => (
                    <Link
                      key={path}
                      href={path}
                      role="menuitem"
                      className={`block rounded-sm px-3 py-2 text-sm transition-colors ${
                        pathname === path
                          ? "bg-accent text-accent-foreground font-semibold"
                          : "text-popover-foreground hover:bg-accent hover:text-accent-foreground"
                      }`}
                    >
                      {t(key)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <LanguageSwitcher />

            {mounted && (
              <button
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label={t("toggleTheme")}
              >
                {resolvedTheme === "dark" ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4" />
                )}
              </button>
            )}

            <Button onClick={handleTryItNow} className="font-medium hidden sm:inline-flex">
              {t("tryItNow")}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
