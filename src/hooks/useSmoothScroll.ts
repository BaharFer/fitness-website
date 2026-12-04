import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

export function useSmoothScroll() {
  const instance = useRef<Lenis | null>(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ duration: 0.8, smoothWheel: true });
      instance.current = lenis;
      const tick = (seconds: number) => lenis.raf(seconds * 1000);

      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        instance.current = null;
      };
    });
    return () => media.revert();
  }, []);

  return (target: HTMLElement) => {
    if (instance.current) {
      // Lenis applies scroll-margin and shares its clock with ScrollTrigger.
      instance.current.scrollTo(target);
    } else {
      target.scrollIntoView({ behavior: 'instant' });
    }
  };
}
