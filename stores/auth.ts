import { defineStore } from 'pinia';
import Cookies from 'js-cookie';

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  avatar_url?: string;
  full_name?: string;
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null as string | null,
    user: null as User | null,
    loading: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'admin' || state.user?.role === 'mod',
  },

  actions: {
    async initAuth() {
      if (import.meta.client) {
        const savedToken = Cookies.get('techdeal_token') || localStorage.getItem('techdeal_token');
        const savedUser = localStorage.getItem('techdeal_user');
        if (savedToken) {
          this.token = savedToken;
          if (savedUser) {
            try {
              this.user = JSON.parse(savedUser);
            } catch (e) {
              this.user = null;
            }
          }
          // Refresh user profile in background
          this.fetchMe();
        }
      }
    },

    async fetchMe() {
      if (!this.token) return;
      const config = useRuntimeConfig();
      try {
        const res = await $fetch<{ success: boolean; data?: User; user?: User }>(
          `${config.public.apiUrl}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${this.token}`,
            },
          }
        );
        const userData = (res as any).data || res.user;
        if (userData) {
          this.user = userData;
          if (import.meta.client) {
            localStorage.setItem('techdeal_user', JSON.stringify(userData));
          }
        }
      } catch (e) {
        // If token is invalid or expired
      }
    },

    async login(emailOrUsername: string, password: string): Promise<{ success: boolean; message?: string }> {
      this.loading = true;
      const config = useRuntimeConfig();
      try {
        const res = await $fetch<{ success: boolean; token?: string; user?: User; message?: string }>(
          `${config.public.apiUrl}/auth/login`,
          {
            method: 'POST',
            body: {
              email: emailOrUsername.trim(),
              username: emailOrUsername.trim(),
              password,
            },
          }
        );

        const token = res.token || (res as any).data?.token;
        const user = res.user || (res as any).data?.user;

        if (res.success && token) {
          this.token = token;
          this.user = user || null;

          if (import.meta.client) {
            Cookies.set('techdeal_token', token, { expires: 30 });
            localStorage.setItem('techdeal_token', token);
            if (this.user) {
              localStorage.setItem('techdeal_user', JSON.stringify(this.user));
            }
          }
          return { success: true };
        } else {
          return { success: false, message: res.message || 'Đăng nhập không thành công' };
        }
      } catch (err: any) {
        const msg = err.data?.message || err.data?.error || err.message || 'Lỗi kết nối máy chủ';
        return { success: false, message: msg };
      } finally {
        this.loading = false;
      }
    },

    async register(data: { username: string; email: string; password: string; full_name?: string }): Promise<{ success: boolean; message?: string }> {
      this.loading = true;
      const config = useRuntimeConfig();
      try {
        const res = await $fetch<{ success: boolean; token?: string; user?: User; message?: string }>(
          `${config.public.apiUrl}/auth/register`,
          {
            method: 'POST',
            body: data,
          }
        );

        const token = res.token || (res as any).data?.token;
        const user = res.user || (res as any).data?.user;

        if (res.success && token) {
          this.token = token;
          this.user = user || null;

          if (import.meta.client) {
            Cookies.set('techdeal_token', token, { expires: 30 });
            localStorage.setItem('techdeal_token', token);
            if (this.user) {
              localStorage.setItem('techdeal_user', JSON.stringify(this.user));
            }
          }
          return { success: true };
        } else {
          return { success: false, message: res.message || 'Đăng ký không thành công' };
        }
      } catch (err: any) {
        const msg = err.data?.message || err.data?.error || err.message || 'Lỗi kết nối máy chủ';
        return { success: false, message: msg };
      } finally {
        this.loading = false;
      }
    },

    setAuth(token: string, user: User) {
      this.token = token;
      this.user = user;
      if (import.meta.client) {
        Cookies.set('techdeal_token', token, { expires: 30 });
        localStorage.setItem('techdeal_token', token);
        if (this.user) {
          localStorage.setItem('techdeal_user', JSON.stringify(this.user));
        }
      }
    },

    async loginWithGoogle(idToken: string): Promise<{ success: boolean; message?: string }> {
      this.loading = true;
      const config = useRuntimeConfig();
      try {
        const res = await $fetch<{ success: boolean; token?: string; user?: User; data?: { token?: string; user?: User }; message?: string }>(
          `${config.public.apiUrl}/auth/google`,
          {
            method: 'POST',
            body: { idToken, client: 'web' },
          }
        );

        const token = res.token || res.data?.token;
        const user = res.user || res.data?.user;

        if (token && user) {
          this.setAuth(token, user);
          return { success: true };
        } else {
          return { success: false, message: res.message || 'Đăng nhập Google không thành công' };
        }
      } catch (err: any) {
        const msg = err.data?.message || err.data?.error || err.message || 'Lỗi xác thực Google với máy chủ';
        return { success: false, message: msg };
      } finally {
        this.loading = false;
      }
    },

    logout() {
      this.token = null;
      this.user = null;
      if (import.meta.client) {
        Cookies.remove('techdeal_token');
        localStorage.removeItem('techdeal_token');
        localStorage.removeItem('techdeal_user');
      }
    },
  },
});

