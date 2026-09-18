"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  Check,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [gmail, setGmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("/api/register", {
        method: "post",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          gmail,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      alert("Account created successfully");
      router.push("/login");
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-base flex items-center justify-center p-5 md:p-8">
      <div className="w-full max-w-[1040px] min-h-[620px] grid lg:grid-cols-2 rounded-[18px] border border-border bg-surface overflow-hidden shadow-sm">

        {/* Left side */}
        <div className="hidden lg:flex relative flex-col justify-between p-10 bg-surface2 border-r border-border overflow-hidden">
          <div className="absolute -top-28 -left-28 w-72 h-72 rounded-full bg-accent-blue/10 blur-3xl" />
          <div className="absolute -bottom-28 -right-20 w-72 h-72 rounded-full bg-accent-purple/10 blur-3xl" />

          <div className="relative z-10">
            <Link
              href="/"
              className="flex items-center gap-2.5 w-fit"
            >
              <span className="w-8 h-8 rounded-[9px] bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center shadow-sm">
                <Zap
                  size={15}
                  className="text-white"
                  fill="white"
                />
              </span>

              <span className="font-display font-semibold text-[16px] tracking-tight text-ink">
                Compass<span className="text-accent-purple">.ai</span>
              </span>
            </Link>

            <div className="mt-24 max-w-[390px]">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-accent-blue/15 bg-accent-blue/5 px-2.5 py-1 mb-5">
                <Sparkles
                  size={12}
                  className="text-accent-blue"
                />

                <span className="text-[10px] text-accent-blue font-medium">
                  Start your AI workspace
                </span>
              </div>

              <h1 className="font-display text-[34px] leading-[1.12] tracking-tight text-ink">
                One place for
                <br />
                <span className="text-accent-blue">
                  your entire day.
                </span>
              </h1>

              <p className="text-[13px] leading-relaxed text-muted mt-4 max-w-[34ch]">
                Connect your tools, let Compass understand your
                information, and get a clearer picture of what deserves
                your attention.
              </p>

              <div className="mt-8 flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-accent-green/10 text-accent-green flex items-center justify-center">
                    <Check size={12} />
                  </span>

                  <span className="text-[12px] text-muted">
                    Personalized daily briefings
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-accent-purple/10 text-accent-purple flex items-center justify-center">
                    <Check size={12} />
                  </span>

                  <span className="text-[12px] text-muted">
                    Ask your AI agent about your day
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-accent-blue/10 text-accent-blue flex items-center justify-center">
                    <Check size={12} />
                  </span>

                  <span className="text-[12px] text-muted">
                    Important events surfaced automatically
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-[10px] font-mono text-faint">
            PERSONAL INTELLIGENCE · COMPASS.AI
          </p>
        </div>

        {/* Right side */}
        <div className="flex items-center justify-center p-6 sm:p-10 md:p-14">
          <div className="w-full max-w-[380px]">

            {/* Mobile logo */}
            <Link
              href="/"
              className="lg:hidden flex items-center gap-2.5 mb-10 w-fit"
            >
              <span className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center">
                <Zap
                  size={13}
                  className="text-white"
                  fill="white"
                />
              </span>

              <span className="font-display font-semibold text-[15px] tracking-tight text-ink">
                Compass<span className="text-accent-purple">.ai</span>
              </span>
            </Link>

            <div className="mb-7">
              <p className="text-[11px] uppercase tracking-[0.12em] text-accent-blue font-medium mb-2">
                Get started
              </p>

              <h2 className="font-display text-[25px] text-ink tracking-tight">
                Create your Compass
              </h2>

              <p className="text-[13px] text-muted mt-1.5">
                Set up your personal AI workspace in a minute.
              </p>
            </div>

            <form
              onSubmit={handleRegister}
              className="flex flex-col gap-4"
            >
              {/* Name */}
              <label className="block">
                <span className="text-[12px] text-muted">
                  Name
                </span>

                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="mt-1.5 w-full bg-surface2 border border-border rounded-[8px] px-3 py-2.5 text-[14px] text-ink placeholder:text-faint focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/10 outline-none transition-all"
                />
              </label>

              {/* Email */}
              <label className="block">
                <span className="text-[12px] text-muted">
                  Email
                </span>

                <input
                  type="email"
                  placeholder="you@domain.com"
                  value={gmail}
                  onChange={(e) => setGmail(e.target.value)}
                  required
                  className="mt-1.5 w-full bg-surface2 border border-border rounded-[8px] px-3 py-2.5 text-[14px] text-ink placeholder:text-faint focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/10 outline-none transition-all"
                />
              </label>

              {/* Password */}
              <label className="block">
                <span className="text-[12px] text-muted">
                  Password
                </span>

                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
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

              {/* Submit */}
              <button
                type="submit"
                className="mt-2 w-full flex items-center justify-center gap-2 rounded-[8px] bg-accent-blue text-base py-2.5 text-[14px] font-medium hover:opacity-90 hover:shadow-sm transition-all"
              >
                Create account
                <ArrowRight size={15} />
              </button>
            </form>

            <p className="text-[13px] text-muted mt-7 text-center">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-accent-blue hover:underline font-medium"
              >
                Sign in
              </Link>
            </p>

            <div className="flex items-center justify-center gap-1.5 mt-6">
              <ShieldCheck
                size={12}
                className="text-accent-green"
              />

              <span className="text-[10px] text-faint">
                Your account is protected
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}