import { create } from 'zustand';

interface AppState {
  // Navegación activa (para breadcrumbs, etc.)
  currentPage: string;
  setCurrentPage: (page: string) => void;

  // Sidebar
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // Loading global
  globalLoading: boolean;
  setGlobalLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentPage: 'dashboard',
  setCurrentPage: (page) => set({ currentPage: page }),

  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  globalLoading: false,
  setGlobalLoading: (loading) => set({ globalLoading: loading }),
}));
