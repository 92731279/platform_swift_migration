"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthResponse, requestJson } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [loginUsername, setLoginUsername] = useState("demo.user");
  const [loginPassword, setLoginPassword] = useState("password123");
  const [registerUsername, setRegisterUsername] = useState("demo.user");
  const [registerEmail, setRegisterEmail] = useState("demo@swift.local");
  const [registerPassword, setRegisterPassword] = useState("password123");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Crée un compte puis connecte-toi.");
  const [error, setError] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      await requestJson<{ id: number }>(
        "/auth/register",
        "",
        {
          method: "POST",
          body: JSON.stringify({
            username: registerUsername,
            email: registerEmail,
            password: registerPassword,
          }),
        },
      );
      setStatus("Compte créé. Tu peux maintenant te connecter.");
      // Clear form fields after successful registration
      setRegisterUsername("");
      setRegisterEmail("");
      setRegisterPassword("");
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : "Erreur d'inscription");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const auth = await requestJson<AuthResponse>(
        "/auth/login",
        "",
        {
          method: "POST",
          body: JSON.stringify({ username: loginUsername, password: loginPassword }),
        },
      );
      window.localStorage.setItem("swift_platform_token", auth.access_token);
      setStatus("Connexion réussie.");
      // Clear login fields after successful login
      setLoginUsername("");
      setLoginPassword("");
      router.push("/dashboard");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Erreur de connexion");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <article className="glass rounded-[28px] p-6">
        <p className="text-xs uppercase tracking-[0.24em] text-cyan-300/80">Accès</p>
        <h2 className="mt-2 text-xl font-semibold text-white">Connexion</h2>
        <form className="mt-6 space-y-4" onSubmit={handleLogin}>
          <input className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none" value={loginUsername} onChange={(event) => setLoginUsername(event.target.value)} placeholder="Nom d'utilisateur" />
          <div className="relative">
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 pr-12 text-sm text-white outline-none"
              type={showLoginPassword ? "text" : "password"}
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              placeholder="Mot de passe"
            />
            <button
              type="button"
              aria-label={showLoginPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              onClick={() => setShowLoginPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400"
            >
              {showLoginPassword ? "Masquer" : "Afficher"}
            </button>
          </div>
          <button className="w-full rounded-2xl bg-sky-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 disabled:opacity-50" disabled={busy} type="submit">Se connecter</button>
        </form>
        <p className="mt-4 text-sm text-slate-300">{status}</p>
        {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
      </article>

      <article className="glass rounded-[28px] p-6">
        <p className="text-xs uppercase tracking-[0.24em] text-emerald-300/80">Création de compte</p>
        <h2 className="mt-2 text-xl font-semibold text-white">Inscription</h2>
        <form className="mt-6 space-y-4" onSubmit={handleRegister}>
          <input className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none" value={registerUsername} onChange={(event) => setRegisterUsername(event.target.value)} placeholder="Nom d'utilisateur" />
          <input className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none" value={registerEmail} onChange={(event) => setRegisterEmail(event.target.value)} placeholder="Email" />
          <div className="relative">
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 pr-12 text-sm text-white outline-none"
              type={showRegisterPassword ? "text" : "password"}
              value={registerPassword}
              onChange={(event) => setRegisterPassword(event.target.value)}
              placeholder="Mot de passe"
            />
            <button
              type="button"
              aria-label={showRegisterPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              onClick={() => setShowRegisterPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400"
            >
              {showRegisterPassword ? "Masquer" : "Afficher"}
            </button>
          </div>
          <button className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-50" disabled={busy} type="submit">Créer le compte</button>
        </form>
      </article>
    </section>
  );
}
