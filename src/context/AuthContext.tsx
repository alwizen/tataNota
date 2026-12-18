"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  User,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

interface AuthContextType {
  user: User | null;
  displayName: string;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateDisplayName: (newName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  displayName: "",
  loading: true,
  authError: null,
  clearAuthError: () => {},
  signInWithGoogle: async () => {},
  signOut: async () => {},
  updateDisplayName: async () => {},
});

export const useAuth = () => useContext(AuthContext);

function isPopupUnfriendlyMobileBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  // Bluefy and iOS WKWebView browsers often fail popup opener communication
  const isBluefy = /Bluefy/i.test(ua);
  const isIOSWebView =
    /iPad|iPhone|iPod/.test(ua) &&
    !/Safari/i.test(ua) &&
    !/CriOS/i.test(ua) &&
    !/FxiOS/i.test(ua);
  return isBluefy || isIOSWebView;
}

function formatAuthError(error: unknown): string {
  const err = error as { code?: string; message?: string };
  const code = err?.code || "";
  const msg = err?.message || "";

  if (code === "auth/popup-closed-by-user") {
    return "Jendela login Google ditutup sebelum selesai.";
  }
  if (
    msg.includes("missing initial state") ||
    code === "auth/missing-initial-state"
  ) {
    return "Browser ini membatasi penyimpanan lintas-domain (sessionStorage). Aktifkan Same-Origin Auth Proxy (NEXT_PUBLIC_USE_SAME_ORIGIN_AUTH=true) dan tambahkan Redirect URI domain Anda di Google Cloud Console.";
  }
  if (code === "auth/unauthorized-domain") {
    return "Domain ini belum terdaftar pada Authorized Domains di Firebase Authentication.";
  }
  return "Gagal masuk dengan Google. Silakan coba lagi.";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(() => Boolean(auth));
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) {
      return;
    }

    // Complete any pending redirect sign-in (e.g., from Bluefy / iOS WebView)
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          setUser(result.user);
          setDisplayName(result.user.displayName || "");
          setAuthError(null);
        }
      })
      .catch((error) => {
        console.error("Redirect sign-in error:", error);
        setAuthError(formatAuthError(error));
      });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setDisplayName(currentUser?.displayName || "");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    if (!auth) {
      setAuthError(
        "Konfigurasi Firebase belum tersedia. Pastikan variabel NEXT_PUBLIC_FIREBASE_* sudah diatur."
      );
      return;
    }

    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    // On Bluefy / iOS WebView, use redirect directly (requires Same-Origin Auth Proxy on production)
    if (isPopupUnfriendlyMobileBrowser()) {
      try {
        await signInWithRedirect(auth, provider);
      } catch (error) {
        console.error("Redirect sign-in failed:", error);
        setAuthError(formatAuthError(error));
      }
      return;
    }

    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      const code = (error as { code?: string })?.code || "";
      if (
        code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment" ||
        code === "auth/cancelled-popup-request"
      ) {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr) {
          console.error("Fallback redirect sign-in failed:", redirectErr);
          setAuthError(formatAuthError(redirectErr));
          return;
        }
      }
      console.error("Error signing in with Google", error);
      setAuthError(formatAuthError(error));
    }
  };

  const signOut = async () => {
    if (!auth) return;
    try {
      await firebaseSignOut(auth);
      setAuthError(null);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  const updateDisplayName = async (newName: string) => {
    const trimmed = newName.trim();
    if (!auth?.currentUser || !trimmed) return;
    await updateProfile(auth.currentUser, { displayName: trimmed });
    setDisplayName(trimmed);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        displayName,
        loading,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signOut,
        updateDisplayName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
