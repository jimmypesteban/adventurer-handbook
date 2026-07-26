import { useEffect, useState } from 'react';

/** Reveals `text` one character at a time; resets whenever `text` changes. */
export function useTypewriter(text: string, speedMs = 28) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    if (!text) return;
    const id = setInterval(() => {
      setCount((c) => {
        if (c >= text.length) {
          clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, speedMs);
    return () => clearInterval(id);
  }, [text, speedMs]);

  return { displayed: text.slice(0, count), done: count >= text.length };
}
