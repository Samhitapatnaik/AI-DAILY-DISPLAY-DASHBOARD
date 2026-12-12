"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, LogOut } from "lucide-react";

export default function ProfileMenu({ name, email, align = "bottom", trigger }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/logout", { method: "POST" });
      localStorage.removeItem("compass_user");
    } catch (e) {
      // ignore
    }
    setOpen(false);
    router.push("/login");
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-3 w-full text-left"
      >
        {trigger}
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute z-50 w-56 rounded-[10px] border border-border bg-surface shadow-lg py-1.5
          ${align === "top" ? "bottom-full left-0 mb-2" : "top-full right-0 mt-2"}`}
        >
          <div className="px-3.5 py-2.5 border-b border-border">
            <p className="text-[13px] text-ink truncate">{name}</p>
            <p className="text-[11px] text-faint truncate">{email}</p>
          </div>

          <Link
            href="/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] text-muted hover:text-ink hover:bg-surface2 transition-colors"
          >
            <SlidersHorizontal size={15} />
            Settings
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full px-3.5 py-2.5 text-[13px] text-accent-pink hover:bg-surface2 transition-colors"
          >
            <LogOut size={15} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}