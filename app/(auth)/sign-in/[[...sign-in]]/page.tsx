"use client";
// app/(auth)/sign-in/[[...sign-in]]/page.tsx
import { useAuth } from "@clerk/nextjs";
import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function SignInPage() {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const redirecting = Boolean(isSignedIn);

  useEffect(() => {
    if (!isSignedIn) return;
    router.replace("/");
  }, [isSignedIn, router]);

  return (
    <div className="auth-shell" data-redirecting={String(redirecting)}>
      <div className="auth-widget-wrap">
        {redirecting && (
          <div className="auth-redirect-overlay">
            <div className="auth-redirect-overlay__spinner" />
            <span className="auth-redirect-overlay__text">Signing you in…</span>
          </div>
        )}

        <SignIn
          fallback={<div className="auth-placeholder auth-placeholder--sign-in" role="status" aria-label="Loading form">
            <div className="auth-redirect-overlay__spinner" />
          </div>}
          appearance={{
            variables: {
              colorPrimary: "#e85b2a",
              colorBackground: "#f3eee5",
              colorText: "#191713",
              borderRadius: "2px",
              fontFamily: "var(--font-dm-sans), sans-serif",
            },
            elements: {
              rootBox: "auth-root-box",
              cardBox: "auth-white-card",
              formButtonPrimary: "transition-all duration-150",
              footerAction: "flex justify-center",
            },
          }}
          fallbackRedirectUrl="/"
          signUpUrl="/sign-up"
        />
      </div>

      <div className="auth-secondary-action">
        <Link
          href="/forgot-password"
          className="auth-forgot-link text-sm transition-colors"
        >
          Forgot your password?
        </Link>
      </div>
    </div>
  );
}
