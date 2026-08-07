import { useRef, useEffect, useState } from 'react';

// Internal ref-based scroll tracker. Updates at RAF speed without setState overhead.
// Used by CameraPath and CarModel via a shared context to avoid prop drilling.
function useScrollRef() {
  const rawScrollRef = useRef(0);
  const smoothedRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const updateScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      rawScrollRef.current = totalScroll <= 0
        ? 0
        : Math.min(1, Math.max(0, window.scrollY / totalScroll));
    };

    const loop = () => {
      // Smooth lerp: 12% per frame = ~60fps damped response
      smoothedRef.current += (rawScrollRef.current - smoothedRef.current) * 0.12;
      rafRef.current = requestAnimationFrame(loop);
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('scroll', updateScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return smoothedRef;
}

// React-state hook: updates at most once per RAF frame, only when scroll changes by >0.001
// This limits React re-renders to ~60/s MAX and eliminates raw scroll event floods.
export function useScrollStory(): number {
  const [progress, setProgress] = useState(0);
  const smoothedRef = useScrollRef();
  const lastRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const loop = () => {
      const cur = smoothedRef.current;
      if (Math.abs(cur - lastRef.current) > 0.0008) {
        lastRef.current = cur;
        setProgress(cur);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [smoothedRef]);

  return progress;
}
