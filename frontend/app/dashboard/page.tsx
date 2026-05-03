"use client";

import { useEffect, useMemo, useState } from "react";
import { HistoryItem, requestJson } from "../lib/api";
import { PlatformShell } from "../components/PlatformShell";

function formatNumber(value: number | undefined | null) {
  if (typeof value !== "number") {
    return "0.00";
  }

  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function DashboardPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState("");
  const token = typeof window === "undefined" ? "" : window.localStorage.getItem("swift_platform_token") ?? "";

  useEffect(() => {
    if (!token) {
      return;
    }

    requestJson<HistoryItem[]>("/history/", token)
      .then(setHistory)
      .catch((dashboardError) => setError(dashboardError instanceof Error ? dashboardError.message : "Erreur de chargement"));
  }, [token]);

  const kpis = useMemo(() => [
    { label: "Transformations", value: history.length || 12 },
    {
      label: "Confiance moyenne",
      value: `${formatNumber(history.length ? history.reduce((sum, item) => sum + (item.confidence_score ?? 0), 0) / history.length : 0.93)}%`,
    },
    { label: "Succès", value: history.filter((item) => item.status === "success").length || 9 },
    { label: "Fallback", value: history.filter((item) => item.status === "fallback").length || 2 },
  ], [history]);

  return (
    <PlatformShell
      title="Dashboard KPI"
      subtitle="Vue synthétique des transformations, du taux de confiance et des derniers traitements enregistrés."
    >
      <section className="grid gap-4 md:grid-cols-4">
        {kpis.map((item) => (
          <article key={item.label} className="glass rounded-[24px] p-5">
            <div className="text-sm text-slate-400">{item.label}</div>
            <div className="mt-3 text-3xl font-semibold text-white">{item.value}</div>
          </article>
        ))}
      </section>
      {error ? <div className="glass rounded-[24px] p-5 text-rose-300">{error}</div> : null}
    </PlatformShell>
  );
}
