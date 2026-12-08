import { apiFetch, HttpError } from './client';
import { store } from '@/app/store/store';
import { clearSession, setAuthenticated } from '@/features/auth/model/authSlice';
import { removeSession, writeSession } from '@/features/auth/lib/sessionStorage';

describe('apiFetch authentication handling', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    removeSession();
    store.dispatch(clearSession());
    global.fetch = originalFetch;
  });

  it('clears the session on 401 and does not retry the request', async () => {
    const expiresAt = '2099-01-01T00:00:00.000Z';
    writeSession({ accessToken: 'test-token', tokenType: 'Bearer', expiresAt });
    store.dispatch(setAuthenticated(expiresAt));
    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ title: 'Unauthorized' }),
    } as Response);
    global.fetch = fetchMock;

    await expect(
      apiFetch('/api/sales/summary?startDate=2026-12-01&endDate=2026-12-07'),
    ).rejects.toBeInstanceOf(HttpError);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(store.getState().auth).toMatchObject({ isAuthenticated: false, expired: true });
    expect(window.sessionStorage.length).toBe(0);
  });

  it('preserves a stable API error code for feature-specific conflict handling', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ code: 'category_in_use', message: 'Há produtos usando esta categoria.' }),
    } as Response);

    await expect(apiFetch('/api/categories/category-id', { method: 'DELETE' })).rejects.toMatchObject({
      status: 409,
      code: 'category_in_use',
      message: 'Há produtos usando esta categoria.',
    });
  });
});
