import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { login } from '@/features/auth/api/authApi';
import { setAuthenticated } from '@/features/auth/model/authSlice';
import { writeSession } from '@/features/auth/lib/sessionStorage';
import type { AppDispatch } from '@/app/store/store';
import { HttpError } from '@/api/client';

const schema = z.object({
  username: z.string().trim().min(3).max(64),
  password: z.string().min(1, 'Informe sua senha.'),
});
type LoginValues = z.infer<typeof schema>;

export function LoginForm() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState('');
  const form = useForm<LoginValues>({ resolver: zodResolver(schema) });
  const mutation = useMutation({
    mutationFn: login,
    retry: false,
    onSuccess: (session) => {
      writeSession(session);
      dispatch(setAuthenticated(session.expiresAt));
      const from = (
        location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null
      )?.from;
      navigate(
        from?.pathname ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}` : '/visao-geral',
        { replace: true },
      );
    },
    onError: (error) =>
      setFormError(
        error instanceof HttpError && error.status === 401
          ? 'Usuário ou senha inválidos.'
          : error instanceof HttpError && error.status === 429
            ? 'Muitas tentativas. Aguarde um minuto e tente novamente.'
            : error.message,
      ),
  });

  return (
    <form
      className="w-full space-y-4"
      onSubmit={form.handleSubmit((values) => {
        setFormError('');
        mutation.mutate(values);
      })}
    >
      <label className="block text-sm font-semibold" htmlFor="username">
        Usuário
        <input
          id="username"
          autoComplete="username"
          aria-invalid={Boolean(form.formState.errors.username)}
          aria-describedby={form.formState.errors.username ? 'username-error' : undefined}
          className="mt-2 h-12 w-full rounded-xl border border-[#ddd3e2] bg-white px-3 font-normal transition outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
          {...form.register('username')}
        />
      </label>
      {form.formState.errors.username && (
        <p id="username-error" role="alert" className="mt-1 text-sm text-[#8a2a2a]">
          Informe um usuário válido.
        </p>
      )}
      <label className="block text-sm font-semibold" htmlFor="password">
        Senha
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(form.formState.errors.password)}
          aria-describedby={form.formState.errors.password ? 'password-error' : undefined}
          className="mt-2 h-12 w-full rounded-xl border border-[#ddd3e2] bg-white px-3 font-normal transition outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
          {...form.register('password')}
        />
      </label>
      {form.formState.errors.password && (
        <p id="password-error" role="alert" className="mt-1 text-sm text-[#8a2a2a]">
          Informe sua senha.
        </p>
      )}
      {formError && (
        <p role="alert" className="rounded-xl bg-[#fdf0f0] p-3 text-sm text-[#8a2a2a]">
          {formError}
        </p>
      )}
      <button
        className="min-h-11 w-full rounded-[14px] bg-[var(--primary)] px-4 font-semibold text-white transition hover:bg-[var(--primary-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={mutation.isPending}
        type="submit"
      >
        {mutation.isPending ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
