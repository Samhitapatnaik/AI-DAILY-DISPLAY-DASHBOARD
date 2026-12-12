"use client";

import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function AppShell({ title, subtitle, user: initialUser, children }) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(initialUser || null);

  useEffect(() => {
    // If user was provided as server prop, use it
    if (initialUser) {
      setUser(initialUser);
      return;
    }

    // Otherwise, fetch user profile dynamically from /api/profile
    let isMounted = true;
    async function loadUserProfile() {
      try {
        const response = await fetch("/api/profile");
        if (response.ok) {
          const data = await response.json();
          if (isMounted && data.user) {
            setUser({
              name: data.user.name,
              gmail: data.user.gmail,
            });
          }
        }
      } catch (err) {
        console.error("Failed to load user profile in AppShell:", err);
      }
    }

    loadUserProfile();

    return () => {
      isMounted = false;
    };
  }, [initialUser]);

  return (
    <div className="min-h-screen flex bg-base">
      <Sidebar open={open} onClose={() => setOpen(false)} user={user} />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar title={title} subtitle={subtitle} onMenu={() => setOpen(true)} user={user} />
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8 max-w-[1180px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
