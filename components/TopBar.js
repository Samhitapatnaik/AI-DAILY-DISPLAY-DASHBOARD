"use client";

import { Menu, Sun, Moon, ArrowUpRight } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import ProfileMenu from "./ProfileMenu";

export default function TopBar({ title, subtitle, onMenu }) {
  const { dark, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-20 h-16 px-4 md:px-8 flex items-center justify-between border-b border-border bg-surface/90 backdrop-blur">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenu}
          className="md:hidden text-muted hover:text-ink shrink-0"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="font-display text-[19px] font-semibold text-ink truncate">
            {title}
          </h1>

          {subtitle ? (
            <p className="text-[12px] text-faint truncate hidden sm:block">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-5 shrink-0">
        <button
          onClick={toggle}
          aria-label="Toggle theme"
          className="w-8 h-8 rounded-full bg-accent-amber/15 flex items-center justify-center text-accent-amber hover:bg-accent-amber/25 transition-colors"
        >
          {dark ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <a
          href="#"
          className="hidden sm:flex items-center gap-1 text-[13px] text-muted hover:text-ink transition-colors"
        >
          Landing Page
          <ArrowUpRight size={13} />
        </a>

        <span className="hidden sm:flex items-center gap-1.5 text-[13px] text-muted">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-green" />
          </span>
          Sync Live
        </span>

        <ProfileMenu
          name="Samhita"
          email="samhita@gmail.com"
          align="bottom"
          trigger={
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center text-[11px] text-white font-medium">
              SP
            </div>
          }
        />
      </div>
    </header>
  );
}