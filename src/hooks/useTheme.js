import { useCallback, useState } from 'react';

// public/index.html applies the saved theme before the first paint.
export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  const toggle = useCallback(() => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* storage can be blocked */ }
    setDark(next === 'dark');
  }, []);
  return [dark, toggle];
}
