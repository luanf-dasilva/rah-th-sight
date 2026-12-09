import { create } from 'zustand';

const useAuthStore = create(set => ({
  username: null,
  isLoggedIn: false,
  login: username => set({ username, isLoggedIn: true }),
  logout: () => set({ username: null, isLoggedIn: false }),
  refresh: async () => {
    try {
      const response = await fetch('/api/session/me');
      if (response.ok) {
        const { username } = await response.json();
        set({ username, isLoggedIn: true });
      } else set({ username: null, isLoggedIn: false });
    } catch { set({ username: null, isLoggedIn: false }); }
  },
}));
export default useAuthStore;
