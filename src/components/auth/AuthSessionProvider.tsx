"use client";

import { BrowserProvider } from "ethers";
import { Loader2, LogOut, ShieldCheck, Wallet, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { authApi } from "@/lib/api";
import { type AuthUser, buildSiweMessage, shortAddress } from "@/lib/auditorRental";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  refreshSession: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
  setRole: (role: "AUDITOR" | "PROTOCOL") => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthSession(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      user: null,
      loading: false,
      authModalOpen: false,
      openAuthModal: () => {},
      closeAuthModal: () => {},
      refreshSession: async () => null,
      logout: async () => {},
      setRole: async () => {},
    };
  }
  return ctx;
}

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [mode, setMode] = useState<"wallet" | "email">("wallet");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refreshSession = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const res = await authApi.me();
      setUser(res.user);
      return res.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleWalletSignIn() {
    setBusy(true);
    setError("");
    try {
      const ethereum = (window as unknown as { ethereum?: unknown }).ethereum;
      if (!ethereum) {
        throw new Error("No EVM wallet detected. Install MetaMask or Coinbase Wallet to sign in.");
      }

      const provider = new BrowserProvider(ethereum as never);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      const [{ nonce }, authConfig] = await Promise.all([
        authApi.siweChallenge({ address, chainId }),
        authApi.config().catch(() => null),
      ]);

      const domain = authConfig?.domain || window.location.host;
      const message = buildSiweMessage({
        domain,
        address,
        statement:
          "Sign in to VeerSec Auditor Rental to manage listings, escrow bookings, and deliverables.",
        uri: window.location.origin,
        chainId,
        nonce,
      });

      const signature = await signer.signMessage(message);
      await authApi.siweVerify({ message, signature });
      await refreshSession();
      setAuthModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wallet sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleNativeAuth(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (isRegister) {
        await authApi.nativeRegister({ email, password });
      } else {
        await authApi.nativeLogin({ email, password });
      }
      await refreshSession();
      setAuthModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  async function setRole(role: "AUDITOR" | "PROTOCOL") {
    setBusy(true);
    setError("");
    try {
      await authApi.selectRole(role);
      await refreshSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await authApi.logout().catch(() => null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authModalOpen,
        openAuthModal: () => {
          setError("");
          setAuthModalOpen(true);
        },
        closeAuthModal: () => setAuthModalOpen(false),
        refreshSession,
        logout,
        setRole,
      }}
    >
      {children}

      {user?.role === "PENDING" && (
        <div className="border-b border-[var(--vs-amber-border)] bg-[var(--vs-amber-soft)] px-4 py-2.5 text-sm text-[var(--vs-amber)]">
          <div className="mx-auto flex max-w-[78rem] flex-wrap items-center justify-between gap-3">
            <span className="vs-mono text-xs font-medium">
              Session active ({shortAddress(user.wallet) !== "—" ? shortAddress(user.wallet) : user.email}). Choose a workspace role to enable booking or listing actions:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void setRole("PROTOCOL")}
                className="vs-btn-secondary min-h-8 px-3 text-xs"
              >
                Continue as Protocol
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void setRole("AUDITOR")}
                className="vs-btn-accent min-h-8 px-3 text-xs"
              >
                Continue as Auditor
              </button>
            </div>
          </div>
        </div>
      )}

      {authModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="vs-workbench-frame w-full max-w-md overflow-hidden rounded-[var(--vs-radius-lg)]">
            <div className="flex items-center justify-between border-b border-[var(--vs-rule)] bg-[var(--vs-surface-2)] px-5 py-4">
              <div>
                <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                  Proof of Audits Session
                </p>
                <h2 id="auth-dialog-title" className="m-0 mt-0.5 text-base font-semibold text-[var(--vs-fg)]">
                  {user ? "Connected Account" : "Sign in to VeerSec"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                aria-label="Close sign-in dialog"
                className="vs-focus inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] text-[var(--vs-fg)] hover:bg-[var(--vs-surface-3)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {user ? (
                <div className="space-y-4">
                  <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="vs-mono text-xs text-[var(--vs-muted)]">Role</span>
                      <span className="vs-mono rounded border border-[var(--vs-ice-border)] bg-[var(--vs-ice-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--vs-ice)]">
                        {user.role}
                      </span>
                    </div>
                    {user.wallet && (
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="vs-mono text-xs text-[var(--vs-muted)]">Wallet</span>
                        <span className="vs-mono text-xs font-medium text-[var(--vs-fg)]">
                          {shortAddress(user.wallet)}
                        </span>
                      </div>
                    )}
                    {user.email && (
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="vs-mono text-xs text-[var(--vs-muted)]">Email</span>
                        <span className="text-xs font-medium text-[var(--vs-fg)]">{user.email}</span>
                      </div>
                    )}
                    {typeof user.globalScore === "number" && (
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="vs-mono text-xs text-[var(--vs-muted)]">Reputation</span>
                        <span className="vs-mono text-xs font-semibold text-[var(--vs-emerald)]">
                          {user.globalScore} pts · T{user.tier ?? "—"}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      void logout();
                      setAuthModalOpen(false);
                    }}
                    className="vs-btn-secondary w-full text-sm"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div
                    role="tablist"
                    className="grid grid-cols-2 rounded-lg border border-[var(--vs-rule)] bg-[var(--vs-bg)] p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "wallet"}
                      onClick={() => {
                        setMode("wallet");
                        setError("");
                      }}
                      className={`vs-mono rounded-md py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        mode === "wallet"
                          ? "bg-[var(--vs-surface-3)] text-[var(--vs-fg)]"
                          : "text-[var(--vs-muted)] hover:text-[var(--vs-fg)]"
                      }`}
                    >
                      Wallet (SIWE)
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "email"}
                      onClick={() => {
                        setMode("email");
                        setError("");
                      }}
                      className={`vs-mono rounded-md py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        mode === "email"
                          ? "bg-[var(--vs-surface-3)] text-[var(--vs-fg)]"
                          : "text-[var(--vs-muted)] hover:text-[var(--vs-fg)]"
                      }`}
                    >
                      Email &amp; Password
                    </button>
                  </div>

                  {mode === "wallet" ? (
                    <div className="space-y-4">
                      <p className="m-0 text-sm leading-relaxed text-[var(--vs-body)]">
                        Authenticate with Sign-In With Ethereum (EIP-4361) against{" "}
                        <code className="vs-mono rounded bg-[var(--vs-surface)] px-1 py-0.5 text-xs">
                          /_backend/api/auth/siwe
                        </code>{" "}
                        using an HttpOnly session cookie.
                      </p>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleWalletSignIn()}
                        className="vs-btn w-full text-sm"
                      >
                        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
                        Sign in with Ethereum Wallet
                      </button>
                      <div className="flex items-start gap-2 rounded-md border border-[var(--vs-rule)] bg-[var(--vs-surface)] p-3 text-xs text-[var(--vs-muted)]">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vs-accent)]" />
                        <span>
                          Escrow settlements execute on Base Sepolia (Chain 84532). Make sure your
                          wallet is connected to an approved Proof of Audits account.
                        </span>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={(e) => void handleNativeAuth(e)} className="space-y-3">
                      <div>
                        <label htmlFor="auth-email" className="vs-mono block text-xs text-[var(--vs-muted)]">
                          Email address
                        </label>
                        <input
                          id="auth-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="security@protocol.xyz"
                          className="vs-input mt-1"
                        />
                      </div>
                      <div>
                        <label htmlFor="auth-password" className="vs-mono block text-xs text-[var(--vs-muted)]">
                          Password
                        </label>
                        <input
                          id="auth-password"
                          type="password"
                          required
                          minLength={8}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className="vs-input mt-1"
                        />
                      </div>
                      <button type="submit" disabled={busy} className="vs-btn-accent w-full text-sm">
                        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                        {isRegister ? "Create Account" : "Sign In"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsRegister((prev) => !prev)}
                        className="vs-link w-full bg-transparent border-0 text-center text-xs cursor-pointer"
                      >
                        {isRegister ? "Already have an account? Sign in" : "Need an account? Register"}
                      </button>
                    </form>
                  )}

                  {error && (
                    <p
                      role="alert"
                      className="m-0 rounded-md border border-[var(--vs-crimson-border)] bg-[var(--vs-crimson-soft)] px-3 py-2 text-xs text-[var(--vs-crimson)]"
                    >
                      {error}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}
