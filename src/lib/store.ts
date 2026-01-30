import { create } from 'zustand';

export type AppPhase = 'loading' | 'ready';

interface ContentItem {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
}

interface AppStore {
  // App phase
  phase: AppPhase;
  setPhase: (phase: AppPhase) => void;

  // Active folder (when hovering/clicked)
  activeFolder: string | null;
  setActiveFolder: (folderId: string | null) => void;

  // Open folder (showing contents)
  openFolder: string | null;
  setOpenFolder: (folderId: string | null) => void;

  // Expanded content (full-page view)
  expandedContent: ContentItem | null;
  setExpandedContent: (content: ContentItem | null) => void;

  // Reset to default state
  reset: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  // Initial state
  phase: 'loading',
  activeFolder: null,
  openFolder: null,
  expandedContent: null,

  // Actions
  setPhase: (phase) => set({ phase }),
  setActiveFolder: (activeFolder) => set({ activeFolder }),
  setOpenFolder: (openFolder) => set({ openFolder, expandedContent: null }),
  setExpandedContent: (expandedContent) => set({ expandedContent }),

  reset: () =>
    set({
      phase: 'loading',
      activeFolder: null,
      openFolder: null,
      expandedContent: null,
    }),
}));
