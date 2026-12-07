import { authReducer, clearSession, expireSession, setAuthenticated } from './authSlice';

describe('auth state', () => {
  it('stores only the authentication flag and expiry in Redux', () => {
    const state = authReducer(undefined, setAuthenticated('2099-01-01T00:00:00Z'));
    expect(state.isAuthenticated).toBe(true);
    expect(state.expiresAt).toBe('2099-01-01T00:00:00Z');
    expect(state).not.toHaveProperty('accessToken');
  });

  it('records expiry separately from a manual logout', () => {
    const expired = authReducer(undefined, expireSession());
    const loggedOut = authReducer(expired, clearSession());
    expect(expired.expired).toBe(true);
    expect(loggedOut.expired).toBe(false);
    expect(loggedOut.isAuthenticated).toBe(false);
  });
});
