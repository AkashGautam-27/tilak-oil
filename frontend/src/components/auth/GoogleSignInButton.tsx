"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getRoleRedirectPath, useAuth } from "@/context/AuthContext";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: Record<string, string | number>
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onError: (message: string) => void;
}

export function GoogleSignInButton({ onError }: GoogleSignInButtonProps) {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  useEffect(() => {
    if (!clientId || !buttonContainerRef.current) return;

    const initializeGoogle = () => {
      if (!window.google || !buttonContainerRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response.credential) {
            onError("Google sign-in did not return a credential.");
            return;
          }
          setLoading(true);
          onError("");
          try {
            const user = await loginWithGoogle(response.credential);
            router.replace(getRoleRedirectPath(user.role));
          } catch (err) {
            onError(err instanceof Error ? err.message : "Google authentication failed");
          } finally {
            setLoading(false);
          }
        },
      });

      buttonContainerRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: "outline",
        size: "large",
        width: 360,
        text: "continue_with",
        shape: "rectangular",
      });
    };

    if (window.google) {
      initializeGoogle();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogle;
    script.onerror = () => onError("Failed to load Google Sign-In script.");
    document.body.appendChild(script);
  }, [clientId, loginWithGoogle, onError, router]);

  if (!clientId) {
    return (
      <button
        type="button"
        disabled
        title="Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in frontend/.env.local to enable Google Sign-In"
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-400"
      >
        Continue with Google (Configure Client ID)
      </button>
    );
  }

  return (
    <div className="w-full">
      {loading && (
        <p className="mb-2 text-center text-xs text-slate-600">Signing in with Google...</p>
      )}
      <div ref={buttonContainerRef} className="flex justify-center" />
    </div>
  );
}
