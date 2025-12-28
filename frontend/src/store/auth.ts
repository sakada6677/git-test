import { create } from 'zustand';
import axios from 'axios';

export type Role = 'ADMIN' | 'REGISTRAR' | 'INSTRUCTOR' | 'STUDENT';

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  role: Role | null;
  email: string | null;
  setAuth: (data: { token: string; refreshToken: string; role: Role; email: string }) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  token: null,
  refreshToken: null,
  role: null,
  email: null,
  setAuth: (data) => {
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    set({ token: data.token, refreshToken: data.refreshToken, role: data.role, email: data.email });
  },
  logout: () => {
    delete axios.defaults.headers.common['Authorization'];
    set({ token: null, refreshToken: null, role: null, email: null });
  }
}));
