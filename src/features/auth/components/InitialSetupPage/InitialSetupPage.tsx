import { InitialSetupForm } from '@/features/auth/components/InitialSetupForm';

export function InitialSetupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-5 py-10">
      <section className="w-full max-w-[440px] rounded-[28px] border border-[var(--border)] bg-white p-8">
        <p className="text-sm font-semibold text-[var(--primary)]">Crochês da Ida</p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--primary-dark)]">Configuração inicial</h1>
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
