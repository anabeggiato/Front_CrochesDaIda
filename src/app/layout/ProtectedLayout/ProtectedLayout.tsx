import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import type { AppDispatch, RootState } from '@/app/store/store';
import { clearSession, expireSession } from '@/features/auth/model/authSlice';
import { removeSession } from '@/features/auth/lib/sessionStorage';

const navItems = [
  ['Visão geral', '/visao-geral'],
  ['Vendas', '/vendas'],
  ['Produtos', '/produtos'],
  ['Coleções', '/colecoes'],
  ['Categorias', '/categorias'],
  ['Canais de venda', '/canais-de-venda'],
];

export function ProtectedLayout() {
  const { expiresAt, expired } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const [now, setNow] = useState<number | null>(null);
  const remaining = now === null ? 0 : Math.max(0, Date.parse(expiresAt) - now);
  const minutes = Math.floor(remaining / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1_000);

  useEffect(() => {
    const expiresAtMs = Date.parse(expiresAt);
    if (!Number.isFinite(expiresAtMs)) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    const expiry = window.setTimeout(
      () => {
        removeSession();
        dispatch(expireSession());
      },
      Math.max(0, expiresAtMs - Date.now()),
    );
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(expiry);
    };
  }, [dispatch, expiresAt]);

  useEffect(() => {
    if (expired) navigate('/login', { replace: true, state: { expired: true } });
  }, [expired, navigate]);

  function logout() {
    removeSession();
    dispatch(clearSession());
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen md:flex">
      <aside className="flex w-full flex-col bg-white p-5 md:fixed md:inset-y-0 md:w-[220px]">
        <p className="mb-6 px-2 text-lg font-bold text-[var(--primary-dark)]">Crochês da Ida</p>
        <nav aria-label="Navegação principal" className="flex flex-1 flex-wrap gap-1 md:flex-col">
          {navItems.map(([label, href]) => (
            <Link
              aria-current={location.pathname === href ? 'page' : undefined}
              className={`rounded-xl px-3 py-3 text-sm hover:bg-[var(--tint)] ${
                location.pathname === href
                  ? 'bg-[var(--tint)] font-semibold text-[var(--primary-dark)]'
                  : 'text-[var(--text)]'
              }`}
              key={href}
              to={href}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-5 flex flex-col items-stretch gap-3 pt-4">
          <span className="text-xs text-[var(--text-muted)]">
            Sessão expira em{' '}
            {now === null
              ? '--:--'
              : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`}
          </span>
          <button
            className="min-h-11 rounded-xl border border-[#ddd3e2] bg-white px-3 text-sm font-semibold text-[var(--primary-dark)]"
            onClick={logout}
            type="button"
          >
            Sair
          </button>
        </div>
      </aside>
      <main className="min-h-screen min-w-0 flex-1 p-6 md:ml-[220px] md:p-10">
        <Outlet />
      </main>
    </div>
  );
}
