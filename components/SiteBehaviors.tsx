'use client';

/*
 * Page-content behaviours ported from legacy assets/js/site.js:
 *  - FAQ accordion (delegated, so it also works inside verbatim HTML blobs)
 *  - reveal-on-scroll (IntersectionObserver, reduced-motion aware)
 *  - the home hero photo slideshow (pausable, still under reduced motion)
 * Re-runs on every route change because page content is replaced.
 */
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export function SiteBehaviors() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest('.faq-q');
      if (!btn) return;
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    // Sections already on screen stay shown; only then does .js-reveal let
    // the CSS hide the rest until they scroll in (roadlinx.css, section 15).
    els.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in');
    });
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  // Home hero slideshow (.hero-slides in content/pages.ts): moves .is-active
  // to the next photo every data-interval seconds. It never runs with reduced
  // motion, pauses while hovered or while the tab is hidden, and shows its
  // pause button only once it is running (WCAG 2.2.2).
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.hero-slides');
    if (!root) return;
    const slides = Array.from(root.querySelectorAll('img'));
    if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const toggle = root.querySelector<HTMLButtonElement>('.hero-slides-toggle');
    const seconds = Number(root.dataset.interval) || 6;
    let index = Math.max(0, slides.findIndex((img) => img.classList.contains('is-active')));
    let paused = false;
    let hovered = false;

    const timer = window.setInterval(() => {
      if (paused || hovered || document.hidden) return;
      const next = (index + 1) % slides.length;
      if (!slides[next].complete) return; // wait for the photo to arrive
      slides[index].classList.remove('is-active');
      slides[next].classList.add('is-active');
      index = next;
    }, seconds * 1000);

    const onToggle = () => {
      paused = !paused;
      toggle?.toggleAttribute('data-paused', paused);
      toggle?.setAttribute('aria-label', paused ? 'Play the photos' : 'Pause the photos');
    };
    const onEnter = () => { hovered = true; };
    const onLeave = () => { hovered = false; };
    if (toggle) { toggle.hidden = false; toggle.addEventListener('click', onToggle); }
    root.addEventListener('mouseenter', onEnter);
    root.addEventListener('mouseleave', onLeave);
    return () => {
      window.clearInterval(timer);
      toggle?.removeEventListener('click', onToggle);
      root.removeEventListener('mouseenter', onEnter);
      root.removeEventListener('mouseleave', onLeave);
    };
  }, [pathname]);

  return null;
}
