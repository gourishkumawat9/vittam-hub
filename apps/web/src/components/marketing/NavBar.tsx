"use client";

import { useKnownCurrentUser } from "@vittamhub/api-client";
import { Menu, X } from "@vittamhub/ui/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useScrolled } from "@/hooks/useScrolled";
import { roleHome } from "@/lib/role-home";
import { cn } from "@/lib/utils";

/**
 * One flat list, the same on every screen size: who it's for, then how it
 * works. (It was two hover menus whose items mostly jumped around the home
 * page.) Incubator and university pages stay reachable from the footer. Home
 * sections are linked as "/#id", not "#id", so they also work from other pages.
 */
const LINKS = [
  { href: "/for/founders", label: "Founders" },
  { href: "/for/mentors", label: "Mentors" },
  { href: "/for/investors", label: "Investors" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#community", label: "Community" },
  { href: "/about", label: "About" },
];

export function NavBar() {
  const scrolled = useScrolled();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  // Known only once a page has asked (the startup profile does, the home page doesn't), so signed-out visits cost nothing.
  const { data: user } = useKnownCurrentUser();

  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-stickyNav transition-colors duration-200",
        scrolled || mobileOpen ? "nav-blur" : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-content items-center justify-between px-6">
        <Link href="/" className="tap-target shrink-0" aria-label="VittamHub home">
          {/* 44px inside a 64px bar left the mark filling ~70% of the nav and
              dominating the viewport on phones. 28/32px reads as a confident
              brand mark rather than a splash screen. */}
          <span className="hidden sm:block">
            <Logo height={32} />
          </span>
          <span className="sm:hidden">
            <Logo height={26} />
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex xl:gap-8" aria-label="Primary">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={cn(
                "text-sm font-medium transition-colors hover:text-text-primary",
                pathname === link.href ? "text-text-primary" : "text-text-secondary",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {user ? (
            <Link
              href={roleHome(user.role)}
              className="rounded-button bg-action px-6 py-2.5 text-sm font-medium text-white hover:bg-action-hover transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Your dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-button px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-background-secondary"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-button bg-action px-6 py-2.5 text-sm font-medium text-white hover:bg-action-hover transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {/* The one thing to do here, always in reach: on a phone the hero's own button sits below the fold. */}
          {!mobileOpen && (
            <Link
              href={user ? roleHome(user.role) : "/register"}
              className="tap-target whitespace-nowrap rounded-button bg-action px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-action-hover"
            >
              {user ? "Dashboard" : "Get started"}
            </Link>
          )}
          <button
            type="button"
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-button text-text-primary"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border bg-background px-6 pb-6 pt-2 lg:hidden"
          aria-label="Mobile"
        >
          <ul className="flex flex-col divide-y divide-border">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className="block py-3.5 text-base font-medium text-text-primary"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="flex items-center justify-between py-2 text-base font-medium text-text-primary">
              Light or dark
              <ThemeToggle />
            </li>
          </ul>
          <div className="mt-6 flex flex-col gap-2">
            {user ? (
              <Link
                href={roleHome(user.role)}
                className="rounded-button bg-action px-4 py-3.5 text-center text-sm font-medium text-white hover:bg-action-hover"
              >
                Your dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-button border border-border px-4 py-3.5 text-center text-sm font-medium text-text-primary"
                >
                  Log in
                </Link>
                <Link href="/register" className="rounded-button bg-action px-4 py-3.5 text-center text-sm font-medium text-white hover:bg-action-hover">
                  Get started
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
