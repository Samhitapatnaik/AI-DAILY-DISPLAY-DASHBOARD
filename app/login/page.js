"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import {
  Github,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [gmail, setgmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    console.log("Login Gmail:", gmail);
    console.log("Login Password:", password);

    try {
      const response = await fetch("/api/login", {
        method: "post",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gmail,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      router.push("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  }

  return (
    <div className="min-h-screen bg-base flex items-center justify-center p-5 md:p-8">
      <div className="w-full max-w-[1040px] min-h-[620px] grid lg:grid-cols-2 rounded-[18px] border border-border bg-surface overflow-hidden shadow-sm">

        {/* Left - Product introduction */}
        <div className="hidden lg:flex relative flex-col justify-between p-10 bg-surface2 border-r border-border overflow-hidden">
          {/* Decorative glow */}
          <div className="absolute -top-28 -left-28 w-72 h-72 rounded-full bg-accent-purple/10 blur-3xl" />
          <div className="absolute -bottom-28 -right-20 w-72 h-72 rounded-full bg-accent-blue/10 blur-3xl" />

          <div className="relative z-10">
            <Link
              href="/"
              className="flex items-center gap-2.5 w-fit"
            >
              <span className="w-8 h-8 rounded-[9px] bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center shadow-sm">
                <Zap size={15} className="text-white" fill="white" />
              </span>

              <span className="font-display font-semibold text-[16px] tracking-tight text-ink">
                Compass<span className="text-accent-purple">.ai</span>
              </span>
            </Link>

            <div className="mt-24 max-w-[390px]">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-accent-purple/15 bg-accent-purple/5 px-2.5 py-1 mb-5">
                <Sparkles size={12} className="text-accent-purple" />
                <span className="text-[10px] text-accent-purple font-medium">
                  Your AI personal agent
                </span>
              </div>

              <h1 className="font-display text-[34px] leading-[1.12] tracking-tight text-ink">
                Your day,
                <br />
                <span className="text-accent-purple">
                  understood.
                </span>
              </h1>

              <p className="text-[13px] leading-relaxed text-muted mt-4 max-w-[34ch]">
                Compass brings your emails, schedule, alerts, and
                priorities together so you can focus on what actually
                matters.
              </p>

              <div className="mt-8 flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-accent-green/10 text-accent-green flex items-center justify-center">
                    <ShieldCheck size={12} />
                  </span>
                  <span className="text-[12px] text-muted">
                    Your connected data stays under your control
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-accent-blue/10 text-accent-blue flex items-center justify-center">
                    <Sparkles size={12} />
                  </span>
                  <span className="text-[12px] text-muted">
                    AI turns scattered information into useful context
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-[10px] font-mono text-faint">
            PERSONAL INTELLIGENCE · COMPASS.AI
          </p>
        </div>

        {/* Right - Login */}
        <div className="flex items-center justify-center p-6 sm:p-10 md:p-14">
          <div className="w-full max-w-[380px]">

            {/* Mobile logo */}
            <Link
              href="/"
              className="lg:hidden flex items-center gap-2.5 mb-10 w-fit"
            >
              <span className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center">
                <Zap size={13} className="text-white" fill="white" />
              </span>

              <span className="font-display font-semibold text-[15px] tracking-tight text-ink">
                Compass<span className="text-accent-purple">.ai</span>
              </span>
            </Link>

            <div className="mb-7">
              <p className="text-[11px] uppercase tracking-[0.12em] text-accent-purple font-medium mb-2">
                Welcome back
              </p>

              <h2 className="font-display text-[25px] text-ink tracking-tight">
                Sign in to Compass
              </h2>

              <p className="text-[13px] text-muted mt-1.5">
                Pick up your briefing where you left off.
              </p>
            </div>

            {/* GitHub */}
            <button
              type="button"
              className="w-full flex items-center justify-center gap-2.5 rounded-[8px] border border-border bg-surface py-2.5 text-[13px] text-ink hover:bg-surface2 hover:border-faint transition-all"
            >
              <Github size={16} />
              Continue with GitHub
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <span className="h-px flex-1 bg-border" />
              <span className="font-mono text-[10px] text-faint">
                OR CONTINUE WITH EMAIL
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
            >
              <label className="block">
                <span className="text-[12px] text-muted">
                  Email
                </span>

                <input
                  type="email"
                  required
                  placeholder="you@domain.com"
                  value={gmail}
                  onChange={(e) => setgmail(e.target.value)}
                  className="mt-1.5 w-full bg-surface2 border border-border rounded-[8px] px-3 py-2.5 text-[14px] text-ink placeholder:text-faint focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/10 outline-none transition-all"
                />
              </label>

              <label className="block">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-muted">
                    Password
                  </span>

                  <Link
                    href="#"
                    className="text-[11px] text-accent-blue hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-surface2 border border-border rounded-[8px] px-3 py-2.5 pr-10 text-[14px] text-ink placeholder:text-faint focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/10 outline-none transition-all"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((s) => !s)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-muted transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </label>

              {/* Remember */}
              <button
                type="button"
                role="switch"
                aria-checked={remember}
                onClick={() =>
                  setRemember((r) => !r)
                }
                className="flex items-center gap-2.5 w-fit"
              >
                <span
                  className={`w-9 h-5 rounded-full relative transition-colors ${
                    remember
                      ? "bg-accent-green/70"
                      : "bg-surface2 border border-border"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-3 h-3 rounded-full bg-ink transition-all ${
                      remember
                        ? "left-[18px]"
                        : "left-1"
                    }`}
                  />
                </span>

                <span className="text-[12px] text-muted">
                  Keep me signed in
                </span>
              </button>

              {/* Submit */}
              <button
                type="submit"
                className="mt-1 w-full flex items-center justify-center gap-2 rounded-[8px] bg-accent-blue text-base py-2.5 text-[14px] font-medium hover:opacity-90 hover:shadow-sm transition-all"
              >
                Sign in
                <ArrowRight size={15} />
              </button>
            </form>

            {/* Register */}
            <p className="text-[13px] text-muted mt-7 text-center">
              New to Compass?{" "}
              <Link
                href="/register"
                className="text-accent-blue hover:underline font-medium"
              >
                Create your account
              </Link>
            </p>

            <div className="flex items-center justify-center gap-1.5 mt-6">
              <ShieldCheck size={12} className="text-accent-green" />
              <span className="text-[10px] text-faint">
                Secure authentication
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}