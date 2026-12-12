"use client";

import {
  Menu,
  Sun,
  Moon,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import ProfileMenu from "./ProfileMenu";

export default function TopBar({ title, subtitle, onMenu, user }) {
  const { dark, toggle } = useTheme();

  const userName = user?.name || "";
  const userEmail = user?.gmail || "";
  const initials = userName
    ? userName
        .split(" ")
        .map((n) => n[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "—";

  return (
    <header
      className="
        sticky top-0 z-20
        h-16
        px-4 md:px-8
        flex items-center justify-between
        border-b border-border
        bg-surface/90
        backdrop-blur-xl
      "
    >
      {/* Left */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile menu */}
        <button
          onClick={onMenu}
          className="
            md:hidden
            w-8 h-8
            rounded-[8px]
            flex items-center justify-center
            text-muted
            hover:text-ink
            hover:bg-surface2
            transition-colors
            shrink-0
          "
          aria-label="Open menu"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1
              className="
                font-display
                text-[18px]
                md:text-[19px]
                font-semibold
                text-ink
                truncate
              "
            >
              {title}
            </h1>
          </div>

          {subtitle ? (
            <p className="text-[12px] text-faint truncate hidden sm:block mt-0.5">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 md:gap-4 shrink-0">
        {/* AI status */}
        <div
          className="
            hidden lg:flex
            items-center gap-2
            px-2.5 py-1.5
            rounded-full
            bg-accent-purple/5
            border border-accent-purple/10
          "
        >
          <Sparkles
            size={13}
            className="text-accent-purple"
          />

          <span className="text-[11px] font-medium text-muted">
            AI Ready
          </span>
        </div>

        {/* Live sync */}
        <div
          className="
            hidden sm:flex
            items-center gap-1.5
            text-[12px]
            text-muted
          "
        >
          <span className="relative flex h-2 w-2">
            <span
              className="
                animate-ping
                absolute
                inline-flex
                h-full w-full
                rounded-full
                bg-accent-green
                opacity-60
              "
            />

            <span
              className="
                relative
                inline-flex
                rounded-full
                h-2 w-2
                bg-accent-green
              "
            />
          </span>

          <span className="hidden md:inline">
            Sync Live
          </span>
        </div>

        {/* Theme */}
        <button
          onClick={toggle}
          aria-label="Toggle theme"
          className="
            w-8 h-8
            rounded-[9px]
            bg-surface2
            border border-border
            flex items-center justify-center
            text-muted
            hover:text-ink
            hover:border-border-strong
            transition-all
          "
        >
          {dark ? (
            <Sun size={15} />
          ) : (
            <Moon size={15} />
          )}
        </button>

        {/* Landing page */}
        <a
          href="#"
          className="
            hidden md:flex
            items-center gap-1
            text-[12px]
            text-muted
            hover:text-ink
            transition-colors
          "
        >
          Landing Page
          <ArrowUpRight size={13} />
        </a>

        {/* Profile */}
        <ProfileMenu
          name={userName}
          email={userEmail}
          align="bottom"
          trigger={
            <div
              className="
                w-8 h-8
                rounded-full
                bg-gradient-to-br
                from-accent-blue
                to-accent-purple
                flex items-center justify-center
                text-[11px]
                text-white
                font-medium
                ring-2
                ring-surface
                hover:scale-[1.03]
                transition-transform
              "
              aria-label="Open profile menu"
            >
              {initials}
            </div>
          }
        />
      </div>
    </header>
  );
}