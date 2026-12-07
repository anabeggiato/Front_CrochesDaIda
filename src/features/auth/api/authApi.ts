import { apiFetch } from '@/api/client';
import type { AuthSession } from '@/features/auth/lib/sessionStorage';

export type LoginInput = { username: string; password: string };
export type RegisterInput = LoginInput & { bootstrapKey: string };
type LoginResponse = AuthSession;
type UserResponse = { id: string; username: string };

export function login(input: LoginInput) {
  return apiFetch<LoginResponse>(
    '/api/auth/login',
    { method: 'POST', body: JSON.stringify(input) },
    false,
  );
}

export function registerInitialUser(input: RegisterInput) {
  return apiFetch<UserResponse>(
    '/api/auth/register',
    { method: 'POST', body: JSON.stringify(input) },
    false,
  );
}
