import { useLayoutEffect } from 'react';

export default function usePageMotion() {
  useLayoutEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const animations = new Map<Element, Animation>();
    const pending = new Map<Element, () => void>();
    const seen = new WeakSet<Element>();
    let entrances: IntersectionObserver | undefined;
    const groups = [
      '.header-inner',
      '.hero-copy > *, .hero-visual',
      '.hero .reveal-line > span',
      '.benefits .reveal-line > span',
      '.workflow .reveal-line > span',
      '.closing-copy .reveal-line > span',
      '.dashboard-metrics > div',
      '.dashboard .chart-bar',
      '.floating-note',
      '.ribbon-inner li',
      '.benefits .section-heading, .benefit-card',
      '.workflow-heading, .workflow-steps > article',
      '.workflow-icon',
      '.production-story > .section-heading, .story-tabs, .story-scene, .story-playback, .story-caption',
      '.product-section .section-heading, .product-tabs, .product-copy, .product-visual',
      '.team-section .section-heading, .team-roles, .team-workspace',
      '.about-illustration, .about-copy > *',
      '.art-part, .production-record-check',
      '.faq-heading, .faq-list > details',
      '.closing-copy > *, .closing-mascot',
      '.footer-top > *, .footer-bottom',
    ];
    const setup = () => {
      entrances?.disconnect();
      animations.forEach(animation => animation.cancel());
      animations.clear();
      pending.clear();
      if (preference.matches) return;
      entrances = new IntersectionObserver(entries => {
        if (preference.matches) return;
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entrances?.unobserve(entry.target);
          pending.get(entry.target)?.();
          pending.delete(entry.target);
        });
      }, { threshold: .08, rootMargin: '0px 0px -24px 0px' });
      groups.forEach(selector => document.querySelectorAll(selector).forEach((element, index) => {
        if (seen.has(element)) return;
        let duration = 720, delay = Math.min(index, 4) * 95;
        let frames: Keyframe[] = [
          { opacity: 0, clipPath: 'inset(0 0 100% 0)', translate: '0 12px' },
          { opacity: 1, clipPath: 'inset(0 0 0% 0)', translate: '0 0' },
        ];
        if (element.matches('.reveal-line > span')) {
          duration = 1050;
          delay = index * 130 + 80;
          frames = [{ translate: '0 125%', transform: 'perspective(900px) rotateX(-32deg) rotateZ(2deg)' }, { translate: '0 0', transform: 'perspective(900px) rotateX(0deg) rotateZ(0deg)' }];
        } else if (element.matches('h1, h2, .section-heading, .workflow-heading') && element.querySelector('.reveal-line')) {
          duration = 180; delay = 0;
          frames = [{ opacity: 0 }, { opacity: 1 }];
        } else if (element.matches('.hero-visual')) {
          duration = 1150; delay = 120;
          frames = [
            { opacity: 0, clipPath: 'inset(46% 4% 46% 4% round 12px)', transform: 'perspective(1200px) rotateX(18deg)', scale: '.9' },
            { opacity: 1, clipPath: 'inset(16% 0% 16% 0% round 12px)', transform: 'perspective(1200px) rotateX(6deg)', scale: '.98', offset: .4 },
            { opacity: 1, clipPath: 'inset(-20% -15% -20% -15% round 12px)', transform: 'perspective(1200px) rotateX(0deg)', scale: '1' },
          ];
        } else if (element.matches('.product-visual, .team-workspace, .story-scene')) {
          duration = 1050;
          frames = [{ opacity: .3, clipPath: 'inset(0 100% 0 0 round 8px)' }, { opacity: 1, clipPath: 'inset(0 0% 0 0 round 8px)' }];
        } else if (element.matches('.dashboard .chart-bar')) {
          duration = 900; delay = 620 + index * 110;
          frames = [{ scale: '1 0' }, { scale: '1 1' }];
        } else if (element.matches('.dashboard-metrics > div')) {
          duration = 700; delay = 480 + index * 95;
          frames = [{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }];
        } else if (element.matches('.floating-note, .closing-mascot')) {
          duration = 1050; delay = element.matches('.floating-note') ? 780 : 120;
          frames = [
            { opacity: 0, translate: '0 64px', rotate: '-9deg', scale: '.85' },
            { opacity: 1, translate: '0 -6px', rotate: '2deg', scale: '1.02', offset: .7 },
            { opacity: 1, translate: '0 0', rotate: '0deg', scale: '1' },
          ];
        } else if (element.matches('.about-illustration')) {
          duration = 180; delay = 0;
          frames = [{ opacity: 0 }, { opacity: 1 }];
        } else if (element.matches('.art-part')) {
          duration = 1000;
          delay = element.matches('.art-record') ? 600 : index * 110;
          frames = [{ opacity: 0, clipPath: 'inset(100% 0 0 0)', translate: '0 14px' }, { opacity: 1, clipPath: 'inset(0% 0 0 0)', translate: '0 0' }];
        } else if (element.matches('.production-record-check')) {
          duration = 500; delay = 1100;
          frames = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }];
        } else if (element.matches('.workflow-icon')) {
          duration = 800;
          frames = [{ opacity: 0, rotate: '-35deg', scale: '.5' }, { opacity: 1, rotate: '0deg', scale: '1' }];
        } else if (element.matches('.workflow-steps > article, .header-inner')) {
          frames = [{ opacity: 0 }, { opacity: 1 }];
        } else if (element.matches('.benefit-card, .ribbon-inner li, .faq-list > details, .product-tabs, .team-roles, .tech-stack')) {
          duration = 900;
          frames = [{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0% 0 0)' }];
        }
        // Content stays visible until an entrance actually starts.
        pending.set(element, () => {
          seen.add(element);
          element.classList.add('has-entered');
          const animation = element.animate(frames, { duration, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
          animations.set(element, animation);
          animation.onfinish = () => {
            animations.delete(element);
            animation.cancel();
          };
        });
        entrances?.observe(element);
      }));
    };
    const revealFocused = (event: FocusEvent) => {
      for (const element of new Set([...pending.keys(), ...animations.keys()])) {
        if (event.target instanceof Element && (element.contains(event.target) || event.target.contains(element))) {
          entrances?.unobserve(element);
          element.classList.add('has-entered');
          seen.add(element);
          pending.delete(element);
          animations.get(element)?.cancel();
          animations.delete(element);
        }
      }
    };
    setup();
    preference.addEventListener('change', setup);
    document.addEventListener('focusin', revealFocused);

    const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('.main-nav > a')];
    const illustration = document.querySelector<HTMLElement>('.about-illustration');
    const root = document.documentElement;
    let navigationTimer: ReturnType<typeof setTimeout>;
    const finishNavigation = () => {
      clearTimeout(navigationTimer);
      if (!root.hasAttribute('data-section-navigation')) return;
      root.removeAttribute('data-section-navigation');
      window.dispatchEvent(new Event('scroll'));
    };
    const navigate = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (preference.matches || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !link || link.download || (link.target && link.target !== '_self')) return;
      if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search || !link.hash) return;
      let id: string;
      try { id = decodeURIComponent(link.hash.slice(1)); } catch { return; }
      if (!document.getElementById(id)) return;
      // Keep the pinned story still while native anchor navigation passes through it.
      root.setAttribute('data-section-navigation', '');
      clearTimeout(navigationTimer);
      navigationTimer = setTimeout(finishNavigation, 250);
    };
    const interruptNavigation = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Escape'].includes(event.key)) finishNavigation();
    };
    let frame = 0;
    const paintScroll = () => {
      frame = 0;
      const travel = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty('--page-progress', String(travel > 0 ? scrollY / travel : 0));
      if (illustration && !preference.matches) {
        const box = illustration.getBoundingClientRect();
        illustration.style.setProperty('--mill-progress', String(Math.max(0, Math.min(1, (innerHeight - box.top) / (innerHeight + box.height)))));
      }
      let current = '', closest = -Infinity;
      navLinks.forEach(link => {
        const top = document.querySelector(link.hash)?.getBoundingClientRect().top ?? Infinity;
        if (top <= innerHeight * .4 && top > closest) { current = link.hash; closest = top; }
      });
      navLinks.forEach(link => {
        if (link.hash === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    const schedule = () => {
      if (root.hasAttribute('data-section-navigation')) {
        clearTimeout(navigationTimer);
        navigationTimer = setTimeout(finishNavigation, 180);
      }
      if (!frame) frame = requestAnimationFrame(paintScroll);
    };
    document.addEventListener('click', navigate);
    document.addEventListener('keydown', interruptNavigation);
    window.addEventListener('wheel', finishNavigation, { passive: true });
    window.addEventListener('touchstart', finishNavigation, { passive: true });
    window.addEventListener('pointerdown', finishNavigation, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    paintScroll();

    const surfaces = document.querySelectorAll<HTMLElement>('.hero-visual, .benefit-card, .about-illustration, .closing-inner');
    const reset = (event: Event) => {
      const element = event.currentTarget as HTMLElement;
      ['--pointer-x', '--pointer-y', '--depth-x', '--depth-y', '--turn-x', '--turn-y'].forEach(name => element.style.removeProperty(name));
    };
    const move = (event: Event) => {
      const pointer = event as PointerEvent;
      if (preference.matches || pointer.pointerType !== 'mouse') return;
      const element = pointer.currentTarget as HTMLElement;
      const box = element.getBoundingClientRect();
      const x = (pointer.clientX - box.left) / box.width, y = (pointer.clientY - box.top) / box.height;
      element.style.setProperty('--pointer-x', `${x * 100}%`);
      element.style.setProperty('--pointer-y', `${y * 100}%`);
      element.style.setProperty('--depth-x', `${(x - .5) * 10}px`);
      element.style.setProperty('--depth-y', `${(y - .5) * 10}px`);
      element.style.setProperty('--turn-x', `${(.5 - y) * 5}deg`);
      element.style.setProperty('--turn-y', `${(x - .5) * 5}deg`);
    };
    surfaces.forEach(element => {
      element.addEventListener('pointermove', move);
      element.addEventListener('pointerleave', reset);
    });
    return () => {
      entrances?.disconnect();
      pending.clear();
      animations.forEach(animation => animation.cancel());
      preference.removeEventListener('change', setup);
      document.removeEventListener('focusin', revealFocused);
      clearTimeout(navigationTimer);
      root.removeAttribute('data-section-navigation');
      document.removeEventListener('click', navigate);
      document.removeEventListener('keydown', interruptNavigation);
      window.removeEventListener('wheel', finishNavigation);
      window.removeEventListener('touchstart', finishNavigation);
      window.removeEventListener('pointerdown', finishNavigation);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      surfaces.forEach(element => {
        element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerleave', reset);
      });
    };
  }, []);
}
