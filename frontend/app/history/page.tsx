"use client";

import { useEffect, useState } from "react";
import { HistoryItem, requestJson } from "../lib/api";
import { PlatformShell } from "../components/PlatformShell";

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState("");
  const [token] = useState(() => {
    if (typeof window === "undefined") {
      return "";
    }

    return window.localStorage.getItem("swift_platform_token") ?? "";
  });

  useEffect(() => {
    if (!token) {
      return;
    }

    requestJson<HistoryItem[]>("/history/", token)
      .then(setHistory)
      .catch((historyError) => setError(historyError instanceof Error ? historyError.message : "Erreur de chargement"));
  }, [token]);

  return (
    <PlatformShell
      title="Historique des transformations"
      subtitle="Consulte les derniers traitements enregistrés localement avec leur statut, score de confiance et date de traitement."
    >
      {!token ? <div className="glass rounded-[24px] p-5 text-amber-300">Connecte-toi depuis la page connexion pour consulter l&apos;historique.</div> : null}
      {error ? <div className="glass rounded-[24px] p-5 text-rose-300">{error}</div> : null}
      <section className="grid gap-3">
        {history.map((item) => (
          <article key={item.id} className="glass rounded-[24px] p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-medium text-white">Traitement #{item.id}</div>
                <div className="text-sm text-slate-400">{item.status}</div>
              </div>
              <div className="text-sm text-slate-300">{item.created_at ? new Date(item.created_at).toLocaleString("fr-FR") : "date inconnue"}</div>
            </div>
          </article>
        ))}
      </section>
    </PlatformShell>
  );
}
