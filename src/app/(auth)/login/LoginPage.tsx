"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Zap, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from '@/lib/hooks/useLogin'
import { getApiError } from "@/lib/utils";
import Link from "next/link";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(false); // ← reset immediately, before anything async
    setIsLoading(true);
    setServerError(null);
    try {
      await login(data.email, data.password);
    } catch (error) {
      console.log("RAW ERROR:", error); // ← add this
      console.log("RESPONSE DATA:", (error as any)?.response?.data); // ← add this
      const message = getApiError(error);
      console.log("PARSED MESSAGE:", message); // ← add this
      setServerError(message);
      form.setError("email", { message: "" });
      form.setError("password", { message: "" });
    } finally {
      setIsLoading(false);
    }
  };

  // clear server error when user starts typing again
  const handleChange = () => {
    if (serverError) {
      setServerError(null);
      form.clearErrors();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface)] flex">
      {/* Left — branding panel */}
      <div className="hidden lg:flex lg:w-1/2 sidebar-bg flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[var(--color-brand-500)] flex items-center justify-center">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-white font-bold text-lg">MerrakiSolutions</span>
        </div>

        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-4xl font-bold text-white leading-tight">
              Welcome back to
              <br />
              <span className="text-[var(--color-brand-400)]">
                your command center.
              </span>
            </h1>
            <p className="text-white/50 mt-4 text-base leading-relaxed">
              Manage templates, orders, blog posts, newsletter campaigns, and
              more — all from one place.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Templates", value: "Sell & Manage" },
              { label: "Orders", value: "Track & Export" },
              { label: "Newsletter", value: "Send Campaigns" },
              { label: "Analytics", value: "Real-time Stats" },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white/5 rounded-xl p-4 border border-white/10"
              >
                <p className="text-xs text-white/40 uppercase tracking-wider">
                  {item.label}
                </p>
                <p className="text-white font-semibold mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/20 text-xs">
          © {new Date().getFullYear()} MerrakiSolutions. All rights reserved.
        </p>
      </div>

      {/* Right — login form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="h-9 w-9 rounded-lg bg-[var(--color-brand-500)] flex items-center justify-center">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-[var(--color-foreground)]">
              MerrakiSolutions
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[var(--color-foreground)]">
              Sign in
            </h2>
            <p className="text-[var(--color-muted-foreground)] text-sm mt-1">
              Enter your credentials to access the admin panel
            </p>
          </div>

          {/* Server error banner */}
          {serverError && (
            <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 animate-scale-in">
              <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-sm text-red-700 font-medium">{serverError}</p>
            </div>
          )}

          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@merrakisolutions.com"
                autoComplete="email"
                autoFocus
                {...form.register("email")}
                onChange={(e) => {
                  form.register("email").onChange(e);
                  handleChange();
                }}
                className={
                  form.formState.errors.email || serverError
                    ? "border-red-300 focus-visible:ring-red-300"
                    : ""
                }
              />
              {form.formState.errors.email?.message && (
                <p className="text-xs text-red-500">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-[var(--color-brand-600)] hover:text-[var(--color-brand-700)] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...form.register("password")}
                  onChange={(e) => {
                    form.register("password").onChange(e);
                    handleChange();
                  }}
                  className={
                    form.formState.errors.password || serverError
                      ? "border-red-300 focus-visible:ring-red-300 pr-10"
                      : "pr-10"
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {form.formState.errors.password?.message && (
                <p className="text-xs text-red-500">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white font-semibold h-11 transition-all duration-200 mt-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
