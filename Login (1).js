
import React, { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { T } from "./i18n";

const SUPABASE_URL = "https://mowtwohcfrjahvxqqqho.supabase.co";
const SUPABASE_KEY = "sb_publishable_EfwAO193kWhSp2vGNRrx7w_E9KnfTwV";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export default function Login({ onDemo }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError(T("Enter your email and password."));
      return;
    }

    if (mode === "signup") {
      if (password.length < 6) {
        setError(T("Password must have at least 6 characters."));
        return;
      }
      if (password !== confirm) {
        setError(T("Passwords do not match."));
        return;
      }
    }

    setBusy(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { name: name.trim() },
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage(T("Account created successfully!"));
        } else {
          setMessage(T("Check your email to confirm your account, then log in."));
          setMode("login");
          setPassword("");
          setConfirm("");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) throw error;
      }
    } catch (err) {
      setError(err.message || T("Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const forgotPassword = async () => {
    setMessage("");
    setError("");

    if (!email.trim()) {
      setError(T("Enter your email address first."));
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo: window.location.origin }
      );

      if (error) throw error;
      setMessage(T("Password reset link sent. Check your email."));
    } catch (err) {
      setError(err.message || T("Could not send reset link."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.logo}>▶ BIDO</h1>
        <p style={styles.subtitle}>{T("A beautiful community")} 🌍</p>

        <div style={styles.tabs}>
          <button
            style={mode === "login" ? styles.activeTab : styles.tab}
            onClick={() => {
              setMode("login");
              setError("");
              setMessage("");
            }}
          >
            {T("Log in")}
          </button>

          <button
            style={mode === "signup" ? styles.activeTab : styles.tab}
            onClick={() => {
              setMode("signup");
              setError("");
              setMessage("");
            }}
          >
            {T("Create account")}
          </button>
        </div>

        <form onSubmit={submit}>
          {mode === "signup" && (
            <>
              <label style={styles.label}>{T("Name")}</label>
              <input style={styles.input} placeholder={T("Your name")} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} required />
            </>
          )}

          <label style={styles.label}>Email</label>
          <input
            style={styles.input}
            type="email"
            placeholder={T("Enter your email")}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label style={styles.label}>{T("Password")}</label>
          <div style={{ position: "relative" }}>
            <input
              style={styles.input}
              type={show ? "text" : "password"}
              placeholder={T("Enter your password")}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              style={styles.show}
              onClick={() => setShow(!show)}
            >
              {T(show ? "Hide" : "Show")}
            </button>
          </div>

          {mode === "signup" && (
            <>
              <label style={styles.label}>{T("Confirm password")}</label>
              <input
                style={styles.input}
                type={show ? "text" : "password"}
                placeholder={T("Confirm your password")}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </>
          )}

          <button style={styles.submit} type="submit" disabled={busy}>
            {busy
              ? T("Please wait...")
              : mode === "login"
              ? T("Login to BIDO")
              : T("Create BIDO account")}
          </button>
        </form>

        {mode === "login" && (
          <button style={styles.forgot} onClick={forgotPassword} disabled={busy}>
            {T("Forgot password?")}
          </button>
        )}

        {message && <p style={styles.success}>{message}</p>}
        {error && <p style={styles.error}>{error}</p>}

        {typeof onDemo === "function" && (
          <button style={styles.forgot} onClick={onDemo}>
            {T("Continue in demo mode")}
          </button>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    minHeight: "100dvh",
    width: "100%",
    boxSizing: "border-box",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "24px 16px",
    background: "linear-gradient(145deg,#07152f,#171044,#35116a)",
    fontFamily: "Arial,sans-serif",
    color: "white",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    boxSizing: "border-box",
    padding: "28px 22px",
    borderRadius: "24px",
    background: "#111b35",
    boxShadow: "0 20px 60px #0007",
  },
  logo: {
    textAlign: "center",
    fontSize: "32px",
    margin: "0 0 8px",
  },
  subtitle: {
    textAlign: "center",
    color: "#aab8d4",
    marginBottom: "25px",
  },
  tabs: {
    display: "flex",
    gap: "8px",
    padding: "5px",
    background: "#091329",
    borderRadius: "12px",
    marginBottom: "22px",
  },
  tab: {
    flex: 1,
    padding: "12px 5px",
    border: 0,
    borderRadius: "9px",
    background: "transparent",
    color: "#b7c2d9",
  },
  activeTab: {
    flex: 1,
    padding: "12px 5px",
    border: 0,
    borderRadius: "9px",
    background: "linear-gradient(100deg,#087bff,#7135e8)",
    color: "white",
    fontWeight: "bold",
  },
  label: {
    display: "block",
    margin: "14px 0 7px",
    fontSize: "14px",
  },
  input: {
    width: "100%",
    minHeight: "48px",
    boxSizing: "border-box",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #394967",
    background: "#091329",
    color: "white",
    fontSize: "15px",
    marginBottom: "5px",
  },
  show: {
    position: "absolute",
    right: "8px",
    top: "10px",
    border: 0,
    background: "transparent",
    color: "#9fc7ff",
  },
  submit: {
    width: "100%",
    minHeight: "49px",
    marginTop: "20px",
    border: 0,
    borderRadius: "11px",
    background: "linear-gradient(100deg,#087bff,#7135e8)",
    color: "white",
    fontSize: "16px",
    fontWeight: "bold",
  },
  forgot: {
    display: "block",
    margin: "16px auto 0",
    border: 0,
    background: "transparent",
    color: "#9fc7ff",
  },
  success: {
    color: "#8ff0bd",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  error: {
    color: "#ff9da8",
    fontSize: "13px",
    lineHeight: 1.5,
  },
};
