import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  // 배경
  bgPrimary: string;
  bgPanel: string;
  bgNode: string;
  bgInput: string;
  bgHover: string;

  // 보더
  border: string;
  borderHover: string;

  // 텍스트
  textPrimary: string;
  textSub: string;
  textBright: string;
  textMuted: string;

  // 엣지/캔버스 배경
  canvasBg: string;
  canvasDot: string;

  // 미니맵
  minimapMask: string;
}

const DARK: ThemeColors = {
  bgPrimary: '#0f1117',
  bgPanel: '#13161f',
  bgNode: '#1a1d2e',
  bgInput: '#0f1117',
  bgHover: '#1a1d2e',

  border: '#2d3148',
  borderHover: '#3d4168',

  textPrimary: '#94a3b8',
  textSub: '#64748b',
  textBright: '#e2e8f0',
  textMuted: '#3d4168',

  canvasBg: '#0f1117',
  canvasDot: '#2d3148',

  minimapMask: '#0f111788',
};

const LIGHT: ThemeColors = {
  bgPrimary: '#f1f5f9',
  bgPanel: '#ffffff',
  bgNode: '#ffffff',
  bgInput: '#f8fafc',
  bgHover: '#f1f5f9',

  border: '#e2e8f0',
  borderHover: '#cbd5e1',

  textPrimary: '#475569',
  textSub: '#94a3b8',
  textBright: '#0f172a',
  textMuted: '#cbd5e1',

  canvasBg: '#f1f5f9',
  canvasDot: '#cbd5e1',

  minimapMask: '#f1f5f988',
};

export const THEMES: Record<ThemeMode, ThemeColors> = {
  dark: DARK,
  light: LIGHT,
};

interface ThemeState {
  mode: ThemeMode;
  colors: ThemeColors;
  toggle: () => void;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: 'dark',
  colors: DARK,

  toggle: () =>
    set((state) => {
      const next: ThemeMode = state.mode === 'dark' ? 'light' : 'dark';
      return { mode: next, colors: THEMES[next] };
    }),

  setMode: (mode) =>
    set({ mode, colors: THEMES[mode] }),
}));
