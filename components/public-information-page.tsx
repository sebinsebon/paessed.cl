import Link from "next/link";
import type { ReactNode } from "react";

export function PublicInformationPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
      <Link href="/" className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--primary-accent)] underline underline-offset-4">Volver a Paessed</Link>
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <div className="mt-7 grid gap-6 leading-relaxed text-[var(--muted)] [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[var(--text)]">
        {children}
      </div>
    </main>
  );
}
