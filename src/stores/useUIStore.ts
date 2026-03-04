import { create } from 'zustand'

interface UIState {
  // Input state
  inputFocused: boolean
  setInputFocused: (focused: boolean) => void

  // Panels
  historyOpen: boolean
  settingsOpen: boolean
  toggleHistory: () => void
  toggleSettings: () => void

  // Loading
  isLoading: boolean
  loadingComplete: boolean
  setIsLoading: (loading: boolean) => void
  setLoadingComplete: (complete: boolean) => void

  // Cursor
  cursorPosition: { x: number; y: number }
  setCursorPosition: (pos: { x: number; y: number }) => void

  // Idle
  isIdle: boolean
  setIsIdle: (idle: boolean) => void
  idlePlaceholder: string
  setIdlePlaceholder: (text: string) => void

  // Audio prompt
  showAudioPrompt: boolean
  setShowAudioPrompt: (show: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  inputFocused: false,
  setInputFocused: (focused) => set({ inputFocused: focused }),

  historyOpen: false,
  settingsOpen: false,
  toggleHistory: () => set((s) => ({ historyOpen: !s.historyOpen, settingsOpen: false })),
  toggleSettings: () => set((s) => ({ settingsOpen: !s.settingsOpen, historyOpen: false })),

  isLoading: true,
  loadingComplete: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
  setLoadingComplete: (complete) => set({ loadingComplete: complete }),

  cursorPosition: { x: 0, y: 0 },
  setCursorPosition: (pos) => set({ cursorPosition: pos }),

  isIdle: false,
  setIsIdle: (idle) => set({ isIdle: idle }),
  idlePlaceholder: 'What are you feeling?',
  setIdlePlaceholder: (text) => set({ idlePlaceholder: text }),

  showAudioPrompt: false,
  setShowAudioPrompt: (show) => set({ showAudioPrompt: show }),
}))
