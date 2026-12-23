"use client";

import { useCurrentUser, useLogout } from "@vittamhub/api-client";
import { Avatar, Drawer } from "@vittamhub/ui";
import { LogOut, Menu, Settings, UserCircle } from "@vittamhub/ui/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { leaveSession } from "@/lib/leave-session";
import { editProfileLink } from "@/lib/role-home";

import { GlobalSearch } from "./GlobalSearch";
import { NotificationBell } from "./NotificationBell";
import { SidebarNav } from "./Sidebar";

export function Topbar() {
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  // Editing the public profile moved here from the sidebar, next to Settings.
  const profileLink = user ? editProfileLink(user.role) : null;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
    } catch {
      return; // shown as a toast; still signed in, so stay put
    }
    leaveSession("/login");
  };

  return (
    <div className="flex h-full items-center justify-between gap-4 px-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setNavOpen(true)}
          aria-label="Open navigation"
          className="tap-target -ml-2 rounded-button p-2 text-text-secondary hover:bg-background-secondary lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        {/* On wide screens the logo sits at the top of the sidebar instead. */}
        <span className="lg:hidden">
          <Logo height={28} />
        </span>
      </div>

      <Drawer open={navOpen} onOpenChange={setNavOpen} title="Menu">
        <SidebarNav onNavigate={() => setNavOpen(false)} />
      </Drawer>

      <div className="hidden flex-1 justify-center sm:flex">
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <NotificationBell />

        {user && (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Account menu"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="tap-target flex items-center gap-2 rounded-button px-2 py-1.5 hover:bg-background-secondary"
            >
              <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-11 z-dropdown w-60 overflow-hidden rounded-card border border-border bg-surface shadow-lg">
                <div className="border-b border-border px-4 py-4">
                  <p className="truncate text-sm font-medium text-text-primary">{user.fullName}</p>
                  <p className="truncate text-xs text-text-secondary">{user.email}</p>
                </div>
                {profileLink && (
                  <Link
                    href={profileLink.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-text-primary transition-colors duration-300 ease-base hover:bg-background-secondary"
                  >
                    <UserCircle className="h-4 w-4" aria-hidden="true" /> {profileLink.label}
                  </Link>
                )}
                <Link
                  href="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-text-primary transition-colors duration-300 ease-base hover:bg-background-secondary"
                >
                  <Settings className="h-4 w-4" aria-hidden="true" /> Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-danger-600 transition-colors duration-300 ease-base hover:bg-background-secondary"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
