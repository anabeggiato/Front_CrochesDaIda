import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { registerInitialUser } from '@/features/auth/api/authApi';
import { HttpError } from '@/api/client';

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Use de 3 a 64 caracteres.')
    .max(64, 'Use de 3 a 64 caracteres.'),
  password: z
    .string()
    .min(12, 'A senha deve ter de 12 a 128 caracteres.')
    .max(128, 'A senha deve ter de 12 a 128 caracteres.'),
  bootstrapKey: z.string().min(1, 'Informe a chave temporária de instalação.'),
});
type SetupValues = z.infer<typeof schema>;

export function InitialSetupForm() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');
  const form = useForm<SetupValues>({ resolver: zodResolver(schema) });
  const mutation = useMutation({
    mutationFn: registerInitialUser,
    retry: false,
    onSuccess: () => navigate('/login', { replace: true, state: { setupComplete: true } }),
    onError: (error) =>
      setFormError(
        error instanceof HttpError && error.status === 429
          ? 'Muitas tentativas. Aguarde um minuto e tente novamente.'
          : error instanceof HttpError && error.status === 401
            ? 'Chave de instalação inválida. Confirme-a com a pessoa responsável pela instalação.'
            : error instanceof HttpError && error.status === 409
              ? 'A conta inicial já foi criada.'
              : error.message,
      ),
  });
  const fields: { name: keyof SetupValues; label: string; type?: string; autoComplete: string }[] =
    [
      { name: 'username', label: 'Usuário', autoComplete: 'username' },
      {
        name: 'password',
        label: 'Senha',
        type: 'password',
        autoComplete: 'new-password',
      },
      {
        name: 'bootstrapKey',
        label: 'Chave temporária de instalação',
        type: 'password',
        autoComplete: 'off',
      },
    ];

  return (
    <form
      className="w-full space-y-4"
      onSubmit={form.handleSubmit((values) => {
        setFormError('');
        mutation.mutate(values);
      })}
    >
      {fields.map(({ name, label, type, autoComplete }) => (
        <div key={name}>
          <label className="block text-sm font-semibold" htmlFor={name}>
            {label}
          </label>
          <input
            id={name}
            type={type ?? 'text'}
            autoComplete={autoComplete}
            aria-invalid={Boolean(form.formState.errors[name])}
            aria-describedby={
              [
                name === 'password' ? 'password-hint' : null,
                form.formState.errors[name] ? `${name}-error` : null,
              ]
                .filter(Boolean)
                .join(' ') || undefined
            }
            className="mt-2 h-12 w-full rounded-xl border border-[#ddd3e2] bg-white px-3 font-normal transition outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
            {...form.register(name)}
          />
          {form.formState.errors[name] && (
            <span
              id={`${name}-error`}
              role="alert"
              className="mt-1 block text-xs font-normal text-[#8a2a2a]"
            >
              {form.formState.errors[name]?.message}
            </span>
          )}
          {name === 'password' && (
            <span
              id="password-hint"
              className="mt-1 block text-xs font-normal text-[var(--text-muted)]"
            >
              Use de 12 a 128 caracteres.
            </span>
          )}
        </div>
      ))}
      {formError && (
        <p role="alert" className="rounded-xl bg-[#fdf0f0] p-3 text-sm text-[#8a2a2a]">
          {formError}
        </p>
      )}
      <p className="text-xs text-[var(--text-muted)]">
        A chave é usada apenas nesta configuração inicial. Remova-a da configuração do servidor após
        criar a conta.
      </p>
      <button
        className="min-h-11 w-full rounded-[14px] bg-[var(--primary)] px-4 font-semibold text-white transition hover:bg-[var(--primary-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={mutation.isPending}
        type="submit"
      >
        {mutation.isPending ? 'Configurando…' : 'Criar conta inicial'}
      </button>
    </form>
  );
}
