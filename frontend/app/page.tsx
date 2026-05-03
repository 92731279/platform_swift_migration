import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen text-slate-100">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <div className="glass rounded-[32px] p-8 md:p-10">
          <p className="text-xs uppercase tracking-[0.32em] text-sky-300/80">Swift Migration Platform</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-white md:text-6xl">
            Une plateforme séparée par interfaces pour migrer SWIFT MT103 vers ISO 20022.
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-300 md:text-lg">
            Choisis l’interface qui t’intéresse: connexion, transformation, historique ou tableau de bord. Chaque vue est maintenant isolée et plus simple à présenter.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="rounded-2xl bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300">
              Commencer
            </Link>
            <Link href="/dashboard" className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              Voir le dashboard
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
