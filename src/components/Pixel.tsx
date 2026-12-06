import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';

// Pixel, the owner's cat (#43). He is decoration, never Content: hidden from assistive tech, no text, no focus stop.
// SiteLayout renders him twice, at the sidebar foot and on the mobile top bar; CSS shows one at a time.
// Every motion is CSS (`src/styles/pixel.css`, keyed on `data-state`). Here he only wakes on a click or tap, and greets
// once per visit.

type State = 'asleep' | 'wake' | 'greet';

/** How long each state plays before he goes back to sleep: its CSS animations, delays included, rounded up. */
const DURATION: Readonly<Record<Exclude<State, 'asleep'>, number>> = { wake: 4700, greet: 3500 };
/** The greeting starts this long after the first load. */
const GREET_DELAY = 1500;
const GREETED_KEY = 'pixel-greeted';

/** Whether this visit is still to be greeted. Blocked storage counts as greeted: no greeting beats one per Page. */
function isGreetingDue(): boolean {
  try {
    return sessionStorage.getItem(GREETED_KEY) === null;
  } catch {
    return false;
  }
}

function markGreeted(): void {
  try {
    sessionStorage.setItem(GREETED_KEY, '1');
  } catch {
    // Unreachable in practice: isGreetingDue already read the same storage.
  }
}

/** Reduced motion keeps him a still, sleeping cat: no greeting, no wake. */
const isMotionReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const BODY = 'M44 59C40 50 42.5 38.5 52 34.5C60 31 70 26.5 82 26.6C93 26.7 100.5 34 100.5 45C100.5 52 98.8 56.6 96 59Z';
const TAIL = 'M96.5 54.5C101.5 58.4 97 59.6 88 59.4C77 59.2 66 59 57 58.8';
const TAIL_TIP = 'M57 58.8C51.5 58.6 47.8 57.6 45 54.8';

export function Pixel({ place }: Readonly<{ place: 'sidebar' | 'bar' }>) {
  // Unique on the Page (two instances), and kept to [\w-] so `url(#…)` parses whatever format useId has.
  const clip = `pixel-${useId().replaceAll(/[^\w-]/g, '')}`;
  const ref = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<State>('asleep');

  useEffect(() => {
    if (state === 'asleep') return;
    const timer = setTimeout(() => {
      setState('asleep');
    }, DURATION[state]);
    return () => {
      clearTimeout(timer);
    };
  }, [state]);

  // The greeting goes to the instance on screen: the other is display: none (both are, on a short desktop window).
  // The mobile one remounts on every in-app navigation (the menu is keyed on the path), hence the visit flag.
  useEffect(() => {
    if (!isGreetingDue() || isMotionReduced()) return;
    const timer = setTimeout(() => {
      const element = ref.current;
      if (!element || element.getClientRects().length === 0 || !isGreetingDue()) return;
      markGreeted();
      setState('greet');
    }, GREET_DELAY);
    return () => {
      clearTimeout(timer);
    };
  }, []);

  const wake = (event: MouseEvent<HTMLSpanElement>) => {
    if (isMotionReduced()) return;
    // On the top bar he lies inside the menu's <summary>: a tap wakes him and leaves the menu closed.
    if (place === 'bar') event.preventDefault();
    setState('wake');
  };

  return (
    <span ref={ref} className='pixel' data-pixel data-place={place} data-state={state} aria-hidden='true' onClick={wake}>
      <svg viewBox='0 0 120 62' focusable='false'>
        <ellipse className='ground' cx='63' cy='60.8' rx='45' ry='1.5' />
        <g className='body'>
          <clipPath id={clip}>
            <path d={BODY} />
          </clipPath>
          <path className='fur' d={BODY} />
          <g clipPath={`url(#${clip})`}>
            <path className='shade' d='M40 59V53.8C52 55.6 66 53.6 80 54.4C88 54.9 95 53.4 102 51V59Z' />
            <path className='dorsal' d='M50 33.6C58 29.8 69 25.4 82 25.4C93.6 25.5 101.6 33.2 101.8 45' />
            <path className='shade' d='M79 59.5Q77.1 45.5 88.5 30.5Q74.1 44.5 79 59.5Z' />
            <path
              className='stripe'
              d='M53.4 31.2Q52.8 38.1 56.4 44.5Q54.4 37.9 56.6 31.8ZM62.4 27.8Q62.4 39.6 67.4 50Q64.4 39.4 66.6 28.2ZM68.2 51.6Q68.4 53.9 70.8 54.6Q70 52.5 68.2 51.6ZM72.6 25.4Q72.7 37.6 76.8 47Q74.5 37.4 76.4 25.6ZM86.4 24.2Q82.5 34.9 86.4 45.5Q84.3 35.1 89.6 25.8ZM98.7 30Q93.8 37.8 95.8 48Q95.4 38.2 101.3 32Z'
            />
          </g>
        </g>
        <path className='cream' d='M33 59.5C34.5 51.5 40.5 47.5 47 48.6C49.6 52 50.2 56 49.8 59.5Z' />
        <path className='shade' d='M24 53.8h15a2.8 2.8 0 0 1 0 5.6H24a2.8 2.8 0 0 1 0-5.6Z' />
        <path className='cream-far' d='M24 53.8a2.8 2.8 0 0 0 0 5.6h3.2v-5.6Z' />
        <path className='tail-fur' d={TAIL} />
        <path className='tail-rings' d={TAIL} />
        <g className='tail-tip'>
          <path className='tail-fur' d={TAIL_TIP} />
          <path className='tip-rings' d={TAIL_TIP} />
          <path className='tip-end' d='M46.4 56.4L45 54.8' />
        </g>
        <g transform='translate(31 42)'>
          <g className='head'>
            <path className='fur' d='M-15.8-1.5L-15.3-18.4Q-15-21.7-12.3-19.9L-3.5-12.9Z' />
            <path className='inner' d='M-13.4-6.4L-13.1-16.3Q-13-17.6-11.9-16.8L-7.1-12.6Z' />
            <g className='ear'>
              <path className='fur' d='M3.5-12.9L12.3-19.9Q15-21.7 15.3-18.4L15.8-1.5Z' />
              <path className='inner' d='M7.1-12.6L11.9-16.8Q13-17.6 13.1-16.3L13.4-6.4Z' />
            </g>
            <path
              className='fur'
              d='M0-13.6C9.4-13.6 16-8 16.5.4C16.7 3 17.9 4.6 17.4 6.2C17 7.4 15.8 7.4 15.3 8.4C12.6 11.9 6.6 13.6 0 13.6S-12.6 11.9-15.3 8.4C-15.8 7.4-17 7.4-17.4 6.2C-17.9 4.6-16.7 3-16.5.4C-16-8-9.4-13.6 0-13.6Z'
            />
            <path
              className='stripe'
              d='M-0.8 -13.2Q-0.4 -11 0 -8.2Q0.4 -11 0.9 -13.2ZM-5.1 -12.4Q-4.4 -10.3 -2.9 -8.6Q-3.6 -10.5 -3.7 -12.6ZM3.7 -12.6Q3.6 -10.5 2.9 -8.6Q4.4 -10.3 5.1 -12.4ZM-9 -10.4Q-7.8 -9.4 -6.4 -8.8Q-7.4 -9.8 -8 -11.2ZM8 -11.2Q7.4 -9.8 6.4 -8.8Q7.8 -9.4 9 -10.4ZM-10.6 1.8Q-13.5 2.4 -16.3 4.3Q-13.3 3 -10.4 3ZM10.4 3Q13.3 3 16.3 4.3Q13.5 2.4 10.6 1.8ZM-11.5 5Q-14 5.5 -16.4 6.8Q-13.8 6.1 -11.3 6ZM11.3 6Q13.8 6.1 16.4 6.8Q14 5.5 11.5 5Z'
            />
            <ellipse className='spec' cx='-6.6' cy='1.9' rx='4.5' ry='4.4' />
            <ellipse className='spec' cx='6.6' cy='1.9' rx='4.5' ry='4.4' />
            <ellipse className='muzzle' cx='-2.9' cy='8.5' rx='3.8' ry='3.2' />
            <ellipse className='muzzle' cx='2.9' cy='8.5' rx='3.8' ry='3.2' />
            <ellipse className='muzzle' cx='0' cy='11.4' rx='3' ry='1.9' />
            <path className='lid' d='M-10.5 2.3q3.9 2.9 7.8 0M2.7 2.3q3.9 2.9 7.8 0' />
            <g className='eyes-open'>
              <path
                className='iris'
                d='M-10.5 1.9C-10.2 -1.3 -8.5 -2.4 -6.6 -2.4S-2.9 -1.3 -2.7 1.9C-2.9 4.5 -4.6 5.9 -6.6 5.9S-10.3 4.5 -10.5 1.9Z'
              />
              <ellipse className='pupil' cx='-6.6' cy='2' rx='1.5' ry='2.9' />
              <circle className='glint' cx='-5.4' cy='.3' r='.95' />
              <path className='lid-line' d='M-10.9 1.5C-10.3 -1.7 -8.5 -2.7 -6.6 -2.7S-2.7 -1.7 -2.3 1.5' />
              <path className='iris' d='M2.7 1.9C3 -1.3 4.7 -2.4 6.6 -2.4S10.3 -1.3 10.5 1.9C10.3 4.5 8.6 5.9 6.6 5.9S2.9 4.5 2.7 1.9Z' />
              <ellipse className='pupil' cx='6.6' cy='2' rx='1.5' ry='2.9' />
              <circle className='glint' cx='7.8' cy='.3' r='.95' />
              <path className='lid-line' d='M2.3 1.5C2.9 -1.7 4.7 -2.7 6.6 -2.7S10.5 -1.7 10.9 1.5' />
            </g>
            <path className='nose' d='M-2.1 5.1h4.2c.6 0 .8.6.4 1L.5 7.6c-.3.3-.7.3-1 0L-2.5 6.1c-.4-.4-.2-1 .4-1Z' />
            <path className='mouth' d='M0 7.6v1.1M-2.5 9.3q1.25 1.1 2.5-.6q1.25 1.7 2.5.6' />
            <path className='whiskers' d='M-6.6 8.3L-19.5 6.6M-6.4 9.7L-19 10.6M6.6 8.3L19.5 6.6M6.4 9.7L19 10.6' />
          </g>
        </g>
        <path className='fur' d='M17.8 55.6h17a3.1 3.1 0 0 1 0 6.2h-17a3.1 3.1 0 0 1 0-6.2Z' />
        <path className='cream' d='M17.8 55.6a3.1 3.1 0 0 0 0 6.2h3.6v-6.2Z' />
        <path className='band' d='M25.8 55.6v6.2M30.3 55.6v6.2' />
      </svg>
    </span>
  );
}
