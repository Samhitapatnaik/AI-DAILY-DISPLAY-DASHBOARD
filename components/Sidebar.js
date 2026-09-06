"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Plug, BellRing, SlidersHorizontal, CreditCard, Zap, X } from "lucide-react";
import ProfileMenu from "./ProfileMenu";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/integrations", label: "Integrations", icon: Plug },
  { href: "/alerts", label: "Alerts", icon: BellRing, badge: 4 },
  { href: "/settings", label: "Settings", icon: SlidersHorizontal },
];

export default function Sidebar({ open, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {/* mobile scrim */}
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`fixed z-40 top-0 left-0 h-full w-[248px] bg-surface border-r border-border
        flex flex-col transition-transform duration-200 ease-out
        md:translate-x-0 md:sticky md:top-0
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between h-16 px-5 border-b border-border shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[9px] bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center shadow-sm">
              <Zap size={16} className="text-white" fill="white" />
            </span>
            <span className="font-display font-semibold text-[15px] tracking-tight text-ink">
              Compass<span className="text-accent-purple">.ai</span>
            </span>
          </div>
          <button
            onClick={onClose}
            className="md:hidden text-muted hover:text-ink"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-[8px] text-[14px] transition-colors
                ${
                  active
                    ? "bg-accent-purple/10 text-accent-purple font-medium"
                    : "text-muted hover:text-ink hover:bg-surface2"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    size={17}
                    strokeWidth={2}
                    className={active ? "text-accent-purple" : "text-faint group-hover:text-muted"}
                  />
                  {item.label}
                </span>
                {item.badge ? (
                  <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-accent-pink/15 text-accent-pink font-medium">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 pb-2">
          <Link
            href="#"
            className="flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-[14px] text-muted hover:text-ink hover:bg-surface2 transition-colors"
          >
            <CreditCard size={17} strokeWidth={2} className="text-faint" />
            Pricing Settings
          </Link>
        </div>

        <div className="px-4 py-4 border-t border-border">
          <ProfileMenu
            name="Samhita"
            email="samhita@gmail.com"
            align="top"
            trigger={
              <>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center text-[12px] text-white font-medium shrink-0">
                  SP
                </div>
                <div className="leading-tight min-w-0">
                  <p className="text-[13px] text-ink truncate">Samhita</p>
                  <p className="text-[11px] text-faint truncate">samhita@gmail.com</p>
                </div>
              </>
            }
          />
        </div>
      </aside>
    </>
  );
}