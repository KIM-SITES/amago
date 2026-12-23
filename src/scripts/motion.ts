import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const media = gsap.matchMedia();
media.add('(prefers-reduced-motion: no-preference)', () => {
  const hero = document.querySelector('.portrait')!;

  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach(photo => {
    if (photo.getBoundingClientRect().top < window.innerHeight * .8) return;
    gsap.from(photo, {
      clipPath: 'inset(0 0 22% 0)', opacity: .55, duration: .95,
      ease: 'power3.out', clearProps: 'opacity,clipPath',
      scrollTrigger: { trigger: photo, start: 'top 91%', once: true },
    });
  });

  for (const section of [hero, ...document.querySelectorAll('#clinica, #atendimento, .wall')]) {
    gsap.fromTo(section.querySelectorAll('.parallax'), { yPercent: -2.6 }, {
      yPercent: 2.6, ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: .55 },
    });
  }
  const refresh = () => ScrollTrigger.refresh();
  document.addEventListener('toggle', refresh, true);
  return () => document.removeEventListener('toggle', refresh, true);
});
