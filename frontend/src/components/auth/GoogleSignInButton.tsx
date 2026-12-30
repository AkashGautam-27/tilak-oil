"use client";

import React from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface GoogleSignInButtonProps {
  onError?: (message: string) => void;
}

export function GoogleSignInButton(_props: GoogleSignInButtonProps) {
  function handleGoogleRedirect() {
    window.location.href = `${API_BASE_URL}/auth/google`;
  }

  return (
    <button
      type="button"
      onClick={handleGoogleRedirect}
      className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
    >
      <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
        <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.05 21.2 7.24 24 12 24z" />
        <path fill="#FBBC05" d="M5 14.01c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.15H1.01C.37 7.43 0 8.88 0 10.65c0 1.77.37 3.22 1.01 4.5l3.99-1.14z" />
        <path fill="#EA4335" d="M12 4.75c1.79 0 3.4.62 4.66 1.82l3.5-3.5C18.08 1.14 15.3 0 12 0 7.24 0 3.05 2.8 1.01 6.85l3.99 3.14c.98-2.96 3.74-5.24 7-5.24z" />
      </svg>
      Continue with Google
    </button>
  );
}
