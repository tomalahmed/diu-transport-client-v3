import { createContext, useContext, ReactNode } from 'react';

interface PageTheme {
  primary: string;
  secondary: string;
  gradient: string;
  accent: string;
}

interface ThemeContextType {
  theme: PageTheme;
  setTheme: (theme: PageTheme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const pageThemes = {
  home: {
    primary: 'from-blue-900 via-blue-800 to-green-700',
    secondary: 'from-blue-600 to-green-600',
    gradient: 'bg-gradient-to-br from-blue-900/95 via-blue-800/90 to-green-700/85',
    accent: 'text-blue-600'
  },
  routes: {
    primary: 'from-purple-900 via-purple-800 to-pink-700',
    secondary: 'from-purple-600 to-pink-600',
    gradient: 'bg-gradient-to-br from-purple-900/95 via-purple-800/90 to-pink-700/85',
    accent: 'text-purple-600'
  },
  tracking: {
    primary: 'from-emerald-900 via-teal-800 to-cyan-700',
    secondary: 'from-emerald-600 to-cyan-600',
    gradient: 'bg-gradient-to-br from-emerald-900/95 via-teal-800/90 to-cyan-700/85',
    accent: 'text-emerald-600'
  },
  schedule: {
    primary: 'from-orange-900 via-amber-800 to-yellow-700',
    secondary: 'from-orange-600 to-yellow-600',
    gradient: 'bg-gradient-to-br from-orange-900/95 via-amber-800/90 to-yellow-700/85',
    accent: 'text-orange-600'
  },
  drivers: {
    primary: 'from-indigo-900 via-blue-800 to-violet-700',
    secondary: 'from-indigo-600 to-violet-600',
    gradient: 'bg-gradient-to-br from-indigo-900/95 via-blue-800/90 to-violet-700/85',
    accent: 'text-indigo-600'
  },
  contact: {
    primary: 'from-rose-900 via-pink-800 to-fuchsia-700',
    secondary: 'from-rose-600 to-fuchsia-600',
    gradient: 'bg-gradient-to-br from-rose-900/95 via-pink-800/90 to-fuchsia-700/85',
    accent: 'text-rose-600'
  },
  policy: {
    primary: 'from-slate-900 via-gray-800 to-zinc-700',
    secondary: 'from-slate-600 to-zinc-600',
    gradient: 'bg-gradient-to-br from-slate-900/95 via-gray-800/90 to-zinc-700/85',
    accent: 'text-slate-600'
  }
};

export function usePageTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    return pageThemes.home;
  }
  return context.theme;
}

export function ThemeProvider({ children, theme }: { children: ReactNode; theme: PageTheme }) {
  return (
    <ThemeContext.Provider value={{ theme, setTheme: () => {} }}>
      {children}
    </ThemeContext.Provider>
  );
}
