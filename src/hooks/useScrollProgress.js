import { useEffect, useState } from 'react';

/**
 * Tracks vertical scroll progress (0–100) for the current page.
 * Returns a number 0–100 representing read percentage.
 */
export default function useScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const calc = () => {
      const scrolled = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(100, (scrolled / total) * 100) : 0);
    };

    window.addEventListener('scroll', calc, { passive: true });
    calc(); // initial
    return () => window.removeEventListener('scroll', calc);
  }, []);

  return progress;
}
