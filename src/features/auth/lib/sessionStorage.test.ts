import { isSessionValid } from './sessionStorage';

describe('session expiry', () => {
  it('accepts a session whose expiry is in the future', () => {
    expect(
      isSessionValid(
        { accessToken: 'token', tokenType: 'Bearer', expiresAt: new Date(2000).toISOString() },
        1000,
      ),
    ).toBe(true);
  });

  it('rejects an expired session', () => {
    expect(
      isSessionValid(
        { accessToken: 'token', tokenType: 'Bearer', expiresAt: new Date(1000).toISOString() },
        1000,
      ),
    ).toBe(false);
  });
});
