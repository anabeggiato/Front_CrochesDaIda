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
          className="mt-2 h-12 w-full rounded-xl border border-[#ddd3e2] px-3 font-normal"
          {...form.register('username')}
        />
      </label>
      {form.formState.errors.username && (
        <p role="alert" className="text-sm text-[#8a2a2a]">
          Informe um usuário válido.
        </p>
      )}
      <label className="block text-sm font-semibold" htmlFor="password">
        Senha
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="mt-2 h-12 w-full rounded-xl border border-[#ddd3e2] px-3 font-normal"
          {...form.register('password')}
        />
      </label>
      {form.formState.errors.password && (
        <p role="alert" className="text-sm text-[#8a2a2a]">
          Informe sua senha.
        </p>
      )}
      {formError && (
        <p role="alert" className="rounded-xl bg-[#fdf0f0] p-3 text-sm text-[#8a2a2a]">
          {formError}
        </p>
      )}
      <button
        className="h-12 w-full rounded-[14px] bg-[var(--primary)] px-4 font-semibold text-white disabled:opacity-60"
        disabled={mutation.isPending}
        type="submit"
      >
        {mutation.isPending ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
