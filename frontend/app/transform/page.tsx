"use client";

import { FormEvent, useState } from "react";
import { PlatformShell } from "../components/PlatformShell";
import { HistoryItem, requestJson, TransformResponse } from "../lib/api";

const SAMPLE_MT103 = `:20:REF20260503
:23B:CRED
:32A:260503EUR1500,00
:50K:/123456789
ACME CORPORATE SA
:59:/987654321
GLOBAL SUPPLIER LTD
:70:Invoice 2026-0042`;

export default function TransformPage() {
  const [swiftMessage, setSwiftMessage] = useState(SAMPLE_MT103);
  const [result, setResult] = useState<TransformResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const token = typeof window === "undefined" ? "" : window.localStorage.getItem("swift_platform_token") ?? "";

  function formatNumber(value: number | undefined | null) {
    if (typeof value !== "number") {
      return "0.00";
    }

    return new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  async function handleTransform(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const transformed = await requestJson<TransformResponse>(
        "/transform/",
        token,
        {
          method: "POST",
          body: JSON.stringify({ swift_message: swiftMessage }),
        },
      );

      setResult(transformed);
      const historyResponse = await requestJson<HistoryItem[]>("/history/", token);
      setHistory(historyResponse);
    } catch (transformError) {
      setError(transformError instanceof Error ? transformError.message : "Erreur de transformation");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PlatformShell
      title="Transformation MT103"
      subtitle="Saisie manuelle d’un MT103, exécution du moteur local et affichage du JSON, des signaux et de l’XML généré."
    >
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <article className="glass rounded-[28px] p-6">
          <h2 className="text-xl font-semibold text-white">Message MT103</h2>
          <form className="mt-6 space-y-4" onSubmit={handleTransform}>
            <textarea
              className="min-h-[260px] w-full rounded-[24px] border border-white/10 bg-slate-950/70 px-4 py-4 font-mono text-sm leading-6 text-slate-100 outline-none"
              value={swiftMessage}
              onChange={(event) => setSwiftMessage(event.target.value)}
              spellCheck={false}
            />
            <div className="flex flex-wrap gap-3">
              <button className="rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50" disabled={busy || !token} type="submit">
                Lancer la transformation
              </button>
              <button className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10" type="button" onClick={() => setSwiftMessage(SAMPLE_MT103)}>
                Charger un exemple
              </button>
            </div>
            {!token ? <p className="text-sm text-amber-300">Connecte-toi depuis la page connexion avant de lancer une transformation.</p> : null}
            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          </form>
        </article>

        <article className="glass rounded-[28px] p-6">
          <h2 className="text-xl font-semibold text-white">Résultat</h2>
          {result ? (
            <div className="mt-6 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="text-xs uppercase tracking-[0.22em] text-slate-400">Statut</div><div className="mt-2 text-lg font-semibold text-white">{result.status}</div></div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="text-xs uppercase tracking-[0.22em] text-slate-400">Confiance</div><div className="mt-2 text-lg font-semibold text-white">{formatNumber(result.confidence_score)}</div></div>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-slate-950/60 p-4">
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400">JSON structuré</div>
                <pre className="mt-3 overflow-x-auto text-xs leading-6 text-slate-200">{JSON.stringify(result.parsed_data, null, 2)}</pre>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-slate-950/60 p-4">
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400">XML ISO 20022</div>
                <pre className="mt-3 max-h-56 overflow-auto text-xs leading-6 text-slate-200">{result.xml_output}</pre>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-[24px] border border-dashed border-white/10 bg-white/[0.03] p-6 text-sm text-slate-400">
              Le résultat de parsing et l’XML apparaîtront ici.
            </div>
          )}
        </article>
      </section>

      <section className="glass rounded-[28px] p-6">
        <h2 className="text-xl font-semibold text-white">Derniers traitements</h2>
        <div className="mt-5 space-y-3">
          {history.slice(0, 5).map((item) => (
            <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-white">#{item.id} - {item.status}</div>
                <div className="text-xs text-slate-400">{formatNumber(item.confidence_score)}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PlatformShell>
  );
}
