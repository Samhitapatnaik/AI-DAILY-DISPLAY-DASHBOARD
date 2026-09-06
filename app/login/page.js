"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Github, Eye, EyeOff, ArrowRight } from "lucide-react";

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
    <div className="min-h-screen bg-base">
      {/* Login form, centered */}
      <div className="flex items-center justify-center min-h-screen p-6 md:p-10">
        <div className="w-full max-w-[380px]">
          <div className="flex items-center gap-2.5 mb-8">
            <span className="w-6 h-6 rounded-[6px] bg-accent-blue flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-base" />
            </span>
            <span className="font-display font-semibold text-[15px] tracking-tight text-ink">
              Compass
            </span>
          </div>

          <h2 className="font-display text-[22px] text-ink">Sign in</h2>
          <p className="text-[13px] text-muted mt-1.5">
            Pick up your briefing where you left off.
          </p>

          <button
            type="button"
            className="mt-6 w-full flex items-center justify-center gap-2.5 rounded-[8px] border border-border bg-surface py-2.5 text-[13.5px] text-ink hover:border-faint transition-colors"
          >
            <Github size={16} />
            Continue with GitHub
          </button>

          <div className="flex items-center gap-3 my-6">
            <span className="h-px flex-1 bg-border" />
            <span className="font-mono text-[11px] text-faint">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="block">
              <span className="text-[12px] text-muted">Email</span>
              <input
                type="email"
                required
                placeholder="you@domain.com"
                value={gmail}
                onChange={(e) => setgmail(e.target.value)}
                className="mt-1.5 w-full bg-surface2 border border-border rounded-[7px] px-3 py-2.5 text-[14px] text-ink placeholder:text-faint focus:border-accent-blue outline-none"
              />
            </label>

            <label className="block">
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">Password</span>
                <Link href="#" className="text-[12px] text-accent-blue hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)} //react usestate lo fill chesthunnam
                  className="w-full bg-surface2 border border-border rounded-[7px] px-3 py-2.5 pr-10 text-[14px] text-ink placeholder:text-faint focus:border-accent-blue outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-muted"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button
              type="button"
              role="switch"
              aria-checked={remember}
              onClick={() => setRemember((r) => !r)}
              className="flex items-center gap-2.5 w-fit"
            >
              <span
                className={`w-9 h-5 rounded-full relative transition-colors ${
                  remember ? "bg-accent-green/70" : "bg-surface2 border border-border"
                }`}
              >
                <span
                  className={`absolute top-1 w-3 h-3 rounded-full bg-ink transition-all ${
                    remember ? "left-[18px]" : "left-1"
                  }`}
                />
              </span>
              <span className="text-[12.5px] text-muted">Keep me signed in</span>
            </button>

            <button
              type="submit"
              className="mt-1 w-full flex items-center justify-center gap-2 rounded-[8px] bg-accent-blue text-base py-2.5 text-[14px] font-medium hover:opacity-90 transition-opacity"
            >
              Sign in
              <ArrowRight size={15} />
            </button>
          </form>

          <p className="text-[13px] text-muted mt-7 text-center">
            New to Compass?{" "}
            <Link href="/register" className="text-accent-blue hover:underline">
              Set up your briefing
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}