"use client";

import { useEffect, useRef, useState } from "react";
import { Plug, Mail, ChevronDown } from "lucide-react";
import StatusPill from "./StatusPill";

const STATUS_CONFIG = {
  connected: { tone: "green", label: "Connected" },
  action_needed: { tone: "amber", label: "Action needed" },
  disconnected: { tone: "muted", label: "Not connected" },
};

const BUTTON_LABEL = {
  connected: "Manage",
  action_needed: "Reconnect",
  disconnected: "Connect",
};

export default function IntegrationCard({
  name,
  description,
  status,
  lastSync,
  onConnect,
  onDisconnect,
}) {
  const [connecting, setConnecting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef(null);

  const config = STATUS_CONFIG[status];

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleClick() {
    if (connecting) return;

    // If already connected, open Manage dropdown
    if (status === "connected") {
      setMenuOpen((o) => !o);
      return;
    }

    setMenuOpen(false);
    setConnecting(true);

    // Real Google OAuth (Gmail & Calendar)
    if (name === "Gmail" || name === "Google Calendar") {
      window.location.href = "/api/google/auth";
      return;
    }

    // Real GitHub OAuth
    if (name === "GitHub") {
      window.location.href = "/api/github/auth";
      return;
    }

    // Real Notion OAuth
    if (name === "Notion") {
      window.location.href = "/api/notion/auth";
      return;
    }

    // Other integrations remain mocked for now
    setTimeout(() => {
      setConnecting(false);
      onConnect?.(name);
    }, 900);
  }

  async function handleDisconnect() {
    setMenuOpen(false);

    // Real Gmail disconnect
    if (name === "Gmail") {
      try {
        const response = await fetch("/api/google/disconnect", {
          method: "POST",
        });

        const data = await response.json();

        if (!response.ok) {
          console.error("Disconnect failed:", data.message);
          return;
        }

        // Update UI immediately
        onDisconnect?.(name);
      } catch (error) {
        console.error("Disconnect error:", error);
      }

      return;
    }

    // Real Google Calendar disconnect
    if (name === "Google Calendar") {
      try {
        const response = await fetch("/api/google/calendar/disconnect", {
          method: "POST",
        });

        const data = await response.json();

        if (!response.ok) {
          console.error("Disconnect failed:", data.message);
          return;
        }

        // Update UI immediately
        onDisconnect?.(name);
      } catch (error) {
        console.error("Disconnect error:", error);
      }

      return;
    }

    // Real GitHub disconnect
    if (name === "GitHub") {
      try {
        const response = await fetch("/api/github/disconnect", {
          method: "POST",
        });

        const data = await response.json();

        if (!response.ok) {
          console.error("Disconnect failed:", data.message);
          return;
        }

        // Update UI immediately
        onDisconnect?.(name);
      } catch (error) {
        console.error("Disconnect error:", error);
      }

      return;
    }

    // Real Notion disconnect
    if (name === "Notion") {
      try {
        const response = await fetch("/api/notion/disconnect", {
          method: "POST",
        });

        const data = await response.json();

        if (!response.ok) {
          console.error("Disconnect failed:", data.message);
          return;
        }

        // Update UI immediately
        onDisconnect?.(name);
      } catch (error) {
        console.error("Disconnect error:", error);
      }

      return;
    }

    // Other integrations remain mocked
    onDisconnect?.(name);
  }

  return (
    <div className="rounded-card border border-border bg-surface p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[15px] text-ink">{name}</h3>

          <p className="text-[12px] text-muted mt-1 leading-relaxed">
            {description}
          </p>
        </div>

        <StatusPill tone={config.tone}>
          {config.label}
        </StatusPill>
      </div>

      {/* Bottom section */}
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <p className="text-[11px] font-mono text-faint">
          {lastSync}
        </p>

        <div className="relative" ref={ref}>
          {/* Main button */}
          <button
            onClick={handleClick}
            disabled={connecting}
            className={`flex items-center gap-1 text-[12px] px-3 py-1.5 rounded-[7px] border transition-colors disabled:opacity-60 disabled:cursor-wait
            ${
              status === "disconnected" || status === "action_needed"
                ? "border-accent-blue text-accent-blue hover:bg-accent-blue/10"
                : "border-border text-muted hover:text-ink hover:border-faint"
            }`}
          >
            {connecting ? "Connecting…" : BUTTON_LABEL[status]}

            {status === "connected" && (
              <ChevronDown size={13} />
            )}
          </button>

          {/* Manage dropdown */}
          {menuOpen && status === "connected" && (
            <div
              role="menu"
              className="absolute z-30 right-0 top-full mt-2 w-48 rounded-[10px] border border-border bg-surface shadow-lg py-1.5"
            >
              {/* Add email - coming later */}
              <button
                type="button"
                disabled
                title="Coming soon"
                className="flex items-center justify-between w-full gap-2.5 px-3.5 py-2.5 text-[13px] text-faint cursor-not-allowed"
              >
                <span className="flex items-center gap-2.5">
                  <Mail size={15} />
                  Add email
                </span>

                <span className="text-[10px] font-mono">
                  Soon
                </span>
              </button>

              {/* Disconnect */}
              <button
                type="button"
                onClick={handleDisconnect}
                className="flex items-center gap-2.5 w-full px-3.5 py-2.5 text-[13px] text-accent-pink hover:bg-surface2 transition-colors"
              >
                <Plug size={15} />
                Disconnect
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}