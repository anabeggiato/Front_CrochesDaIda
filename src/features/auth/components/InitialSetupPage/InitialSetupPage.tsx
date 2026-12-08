import { InitialSetupForm } from '@/features/auth/components/InitialSetupForm';

export function InitialSetupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-8 sm:px-6 sm:py-12">
      <section
        aria-labelledby="setup-title"
        className="w-full max-w-[440px] rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
      >
        <p className="text-sm font-semibold text-[var(--primary)]">Crochês da Ida</p>
        <h1
          id="setup-title"
          className="mt-2 text-[26px] leading-tight font-bold text-[var(--primary-dark)]"
        >
          Configuração inicial
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Crie a conta administrativa inicial.
        </p>
        <div className="mt-6">
          <InitialSetupForm />
        </div>
      </section>
    </main>
  );
}
