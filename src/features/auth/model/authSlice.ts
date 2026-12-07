import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { readSession } from '@/features/auth/lib/sessionStorage';

type AuthState = { isAuthenticated: boolean; expiresAt: string; expired: boolean };
const initialSession = readSession();

const initialState: AuthState = initialSession
  ? { isAuthenticated: true, expiresAt: initialSession.expiresAt, expired: false }
  : { isAuthenticated: false, expiresAt: '', expired: false };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated(state, action: PayloadAction<string>) {
      Object.assign(state, { isAuthenticated: true, expiresAt: action.payload, expired: false });
    },
    clearSession(state) {
      Object.assign(state, { expiresAt: '', isAuthenticated: false, expired: false });
    },
    expireSession(state) {
      Object.assign(state, { expiresAt: '', isAuthenticated: false, expired: true });
    },
  },
});

export const { setAuthenticated, clearSession, expireSession } = authSlice.actions;
export const authReducer = authSlice.reducer;
