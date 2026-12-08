import { useLocation } from 'react-router-dom';
import { LoginForm } from '@/features/auth/components/LoginForm';

type LoginNotice = { expired?: boolean; setupComplete?: boolean } | null;

export function LoginPage() {
  const location = useLocation();
  const notice = location.state as LoginNotice;
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-8 sm:px-6 sm:py-12">
      <section
        aria-labelledby="login-title"
        className="w-full max-w-[440px] rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
      >
        <p className="text-sm font-semibold text-[var(--primary)]">Crochês da Ida</p>
        <h1
          id="login-title"
          className="mt-2 text-[26px] leading-tight font-bold text-[var(--primary-dark)]"
        >
          Entrar no painel
        </h1>
        {notice?.expired && (
          <p className="mt-4 rounded-xl bg-[#fdf0f0] p-3 text-sm text-[#8a2a2a]" role="alert">
            Sessão expirada ou credenciais inválidas. Entre novamente.
          </p>
        )}
        {notice?.setupComplete && (
          <p
            className="mt-4 rounded-xl bg-[var(--tint)] p-3 text-sm text-[var(--primary-dark)]"
            role="status"
          >
            Conta inicial criada. Entre com seu usuário e senha.
          </p>
        )}
        <div className="mt-6">
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
