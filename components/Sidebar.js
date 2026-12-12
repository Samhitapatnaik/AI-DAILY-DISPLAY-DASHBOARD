"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Bot,
  Sparkles,
  Plug,
  BellRing,
  SlidersHorizontal,
  CreditCard,
  Zap,
  X,
} from "lucide-react";
import ProfileMenu from "./ProfileMenu";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutGrid,
  },
  {
    href: "/agent",
    label: "AI Agent",
    icon: Bot,
    highlight: true,
  },
  {
    href: "/briefing",
    label: "Daily Briefing",
    icon: Sparkles,
  },
  {
    href: "/integrations",
    label: "Integrations",
    icon: Plug,
  },
  {
    href: "/alerts",
    label: "Alerts",
    icon: BellRing,
    badge: 4,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: SlidersHorizontal,
  },
];

export default function Sidebar({ open, onClose, user }) {
  const pathname = usePathname();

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
    <>
      {/* Mobile overlay */}
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`fixed z-40 top-0 left-0 h-full w-[248px]
        bg-surface border-r border-border
        flex flex-col
        transition-transform duration-200 ease-out
        md:translate-x-0 md:sticky md:top-0
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* ───────────────── Header ───────────────── */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-border shrink-0">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-2.5"
          >
            <span className="w-8 h-8 rounded-[9px] bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center shadow-sm">
              <Zap
                size={16}
                className="text-white"
                fill="white"
              />
            </span>

            <span className="font-display font-semibold text-[15px] tracking-tight text-ink">
              Compass<span className="text-accent-purple">.ai</span>
            </span>
          </Link>

          <button
            onClick={onClose}
            className="md:hidden text-muted hover:text-ink transition-colors"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* ───────────────── Navigation ───────────────── */}
        <nav className="flex-1 px-3 py-5 flex flex-col gap-1">
          <p className="px-3 mb-2 text-[10px] uppercase tracking-[0.12em] font-semibold text-faint">
            Workspace
          </p>

          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`group relative flex items-center justify-between
                px-3 py-2.5 rounded-[9px]
                text-[14px]
                transition-all duration-150
                ${
                  active
                    ? "bg-accent-purple/10 text-accent-purple font-medium"
                    : "text-muted hover:text-ink hover:bg-surface2"
                }`}
              >
                {/* Active indicator */}
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-accent-purple" />
                )}

                <span className="flex items-center gap-3">
                  <Icon
                    size={17}
                    strokeWidth={active ? 2.2 : 2}
                    className={
                      active
                        ? "text-accent-purple"
                        : "text-faint group-hover:text-muted"
                    }
                  />

                  {item.label}
                </span>

                {item.badge ? (
                  <span
                    className={`text-[11px] min-w-[20px] h-5 px-1.5
                    rounded-full flex items-center justify-center
                    font-medium
                    ${
                      active
                        ? "bg-accent-purple/15 text-accent-purple"
                        : "bg-accent-pink/15 text-accent-pink"
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}

          {/* AI Agent hint */}
          <div className="mt-5 mx-2 p-3 rounded-[10px] bg-accent-purple/5 border border-accent-purple/10">
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles
                size={13}
                className="text-accent-purple"
              />
              <span className="text-[11px] font-semibold text-ink">
                Your AI Agent
              </span>
            </div>

            <p className="text-[11px] leading-relaxed text-muted">
              Ask about your emails, schedule and daily priorities.
            </p>
          </div>
        </nav>

        {/* ───────────────── Pricing ───────────────── */}
        <div className="px-3 pb-2">
          <Link
            href="#"
            className="flex items-center gap-3 px-3 py-2.5
            rounded-[8px]
            text-[14px] text-muted
            hover:text-ink hover:bg-surface2
            transition-colors"
          >
            <CreditCard
              size={17}
              strokeWidth={2}
              className="text-faint"
            />

            Pricing Settings
          </Link>
        </div>

        {/* ───────────────── Profile ───────────────── */}
        <div className="px-4 py-4 border-t border-border">
          <ProfileMenu
            name={userName}
            email={userEmail}
            align="top"
            trigger={
              <>
                <div
                  className="w-8 h-8 rounded-full
                  bg-gradient-to-br from-accent-blue to-accent-purple
                  flex items-center justify-center
                  text-[12px] text-white font-medium shrink-0"
                >
                  {initials}
                </div>

                <div className="leading-tight min-w-0">
                  <p className="text-[13px] text-ink truncate">
                    {userName || "Loading..."}
                  </p>

                  <p className="text-[11px] text-faint truncate">
                    {userEmail || "Account"}
                  </p>
                </div>
              </>
            }
          />
        </div>
      </aside>
    </>
  );
}