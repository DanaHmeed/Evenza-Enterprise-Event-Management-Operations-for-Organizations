"use client";
// app/(auth)/sign-up/[[...sign-up]]/page.tsx

import { useAuth } from "@clerk/nextjs";
import { SignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function SignUpPage() {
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
            <span className="auth-redirect-overlay__text">Creating your account…</span>
          </div>
        )}

        <SignUp
          fallback={<div className="auth-placeholder auth-placeholder--sign-up" role="status" aria-label="Loading form">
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
            },
          }}
          fallbackRedirectUrl="/"
          signInUrl="/sign-in"
        />
      </div>
    </div>
  );
}
