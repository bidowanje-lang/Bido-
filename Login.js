import React, { useState } from "react";
import { createClient } from "@supabase/supabase-js";

// ===== SHIRAMWO IVYAWE HANO (Supabase > Project Settings > API) =====
const SUPABASE_URL = ""; // nk'akarorero: https://abcd1234.supabase.co
const SUPABASE_KEY = ""; // anon / publishable key gusa. NTUSHIREMWO service_role!

export const supabase =
  SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const CSS = `
body{margin:0}
.login{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:20px;color:#fff;font-family:system-ui,sans-serif;
  background:radial-gradient(circle at 90% 0%,#0a6cff55,transparent 45%),radial-gradient(circle at 0% 100%,#a020f055,transparent 45%),#070c1c}
.login *{box-sizing:border-box;margin:0}
.login form{width:100%;max-width:380px;display:flex;flex-direction:column;gap:12px;text-align:center}
.login .mark{width:76px;height:76px;margin:0 auto;border-radius:22px;display:grid;place-items:center;font-size:34px;background:linear-gradient(135deg,#00a2ff,#a020f0)}
.login h1{font-size:34px}
.login p{color:#9aa5c3;font-size:14px}
.login input{width:100%;padding:14px 18px;border-radius:24px;border:1px solid #2a3452;background:#131a2e;color:#fff;font-size:16px;outline:none}
.login input:focus{border-color:#1e90ff}
.login button{border:0;cursor:pointer;font-size:16px}
.login .main{padding:14px;border-radius:24px;color:#fff;font-weight:700;background:linear-gradient(90deg,#0a6cff,#a020f0)}
.login .main:disabled{opacity:.6}
.login .link{background:none;color:#1e90ff;font-size:14px}
.login .msg{color:#ff8ab5}
`;

export default function Login({ onDemo }) {
  const [mode, setMode] = useState("login"); // login | signup | reset
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const change = (m) => {
    setMode(m);
    setMsg("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!supabase) return setMsg("Banza ushiremwo URL na key vya Supabase muri Login.js");
    setBusy(true);
    setMsg("");
    try {
      let result;
      if (mode === "login") {
        result = await supabase.auth.signInWithPassword({ email, password });
      } else if (mode === "signup") {
        result = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name }, emailRedirectTo: window.location.origin },
        });
      } else {
        result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
      }
      if (result.error) setMsg(result.error.message);
      else if (mode === "signup" && !result.data.session) setMsg("Raba email yawe, wemeze konti.");
      else if (mode === "reset") setMsg("Twakurungikiye link kuri email.");
    } catch {
      setMsg("Nta internet canke Supabase ntishoboye kuboneka.");
    }
    setBusy(false);
  };

  return (
    <div className="login">
      <style>{CSS}</style>
      <form onSubmit={submit}>
        <div className="mark">▶</div>
        <h1>BIDO</h1>
        <p>Connect. Share. Discover.</p>
        {mode === "signup" && (
          <input placeholder="Izina ryawe" value={name} onChange={(e) => setName(e.target.value)} required />
        )}
        <input type="email" placeholder="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {mode !== "reset" && (
          <>
            <input
              type={show ? "text" : "password"}
              placeholder="Password (nibura inyuguti 6)"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="button" className="link" onClick={() => setShow(!show)}>
              {show ? "Hisha password" : "Erekana password"}
            </button>
          </>
        )}
        <button className="main" disabled={busy}>
          {busy ? "Rindira..." : mode === "login" ? "Injira" : mode === "signup" ? "Iyandikishe" : "Rungika link"}
        </button>
        {msg && <p className="msg">{msg}</p>}
        {mode === "login" && (
          <button type="button" className="link" onClick={() => change("reset")}>Wibagiye password?</button>
        )}
        <button type="button" className="link" onClick={() => change(mode === "login" ? "signup" : "login")}>
          {mode === "login" ? "Nta konti ufise? Iyandikishe" : "Usanzwe ufise konti? Injira"}
        </button>
        {!supabase && (
          <button type="button" className="link" onClick={onDemo}>Injira nka demo</button>
        )}
      </form>
    </div>
  );
}
