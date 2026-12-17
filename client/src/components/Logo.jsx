import { useId } from 'react';

/*
  Official RIC monogram, traced from the league mark and simplified to
  straight edges. Hexagon colors read theme.css tokens. The static copies
  in public/favicon.svg and the social image use the same geometry with
  the token hex values (#070B12, #F0C14B, #7AD7FF, #C4B5FD, #F5F7FB).
*/
const MONOGRAM =
  'M374 188L309 188L239 252L239 305Z M66 74L30 74L30 254L66 220Z M221 19L185 52L184 193L186 199L221 238Z M383 9L279 9L239 50L239 232L276 197L276 67L295 48L344 48Z M9 9L48 48L111 48L130 66L130 91L81 134L81 162L221 320L220 261L121 150L167 110L167 49L127 9Z';

const HEX = '120,36 194.5,79 194.5,165 120,208 45.5,165 45.5,79';

export function LogoMark({ className }) {
  const uid = useId().replace(/:/g, '');
  const strokeId = `ric-stroke-${uid}`;
  const glowId = `ric-glow-${uid}`;

  return (
    <svg className={className || 'logo-mark'} viewBox="0 0 240 244" aria-hidden="true">
      <defs>
        <linearGradient id={strokeId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-cyan)" />
          <stop offset="46%" stopColor="var(--color-gold)" />
          <stop offset="100%" stopColor="var(--color-violet)" />
        </linearGradient>
        <filter id={glowId} x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <polygon points={HEX} fill="var(--color-bg)" />
      <polygon points={HEX} fill="none" stroke="var(--color-cyan)" strokeWidth="8" strokeLinejoin="miter" filter={`url(#${glowId})`} transform="translate(-5 1)" opacity="0.95" />
      <polygon points={HEX} fill="none" stroke="var(--color-violet)" strokeWidth="8" strokeLinejoin="miter" filter={`url(#${glowId})`} transform="translate(6 7)" opacity="0.9" />
      <polygon points={HEX} fill="none" stroke="var(--color-gold)" strokeWidth="7" strokeLinejoin="miter" filter={`url(#${glowId})`} opacity="0.8" />
      <polygon
        points={HEX}
        fill="none"
        stroke={`url(#${strokeId})`}
        strokeWidth="4.2"
        strokeLinejoin="miter"
      />
      <g transform="translate(56.4 68) scale(0.325)">
        <path fill="var(--color-text)" fillRule="evenodd" d={MONOGRAM} />
      </g>
    </svg>
  );
}

export function LogoLockup() {
  return (
    <span className="logo-lockup">
      <LogoMark />
      <span className="logo-word">RIC League</span>
    </span>
  );
}

export function LogoStack() {
  return (
    <span className="logo-stack">
      <LogoMark className="logo-mark logo-mark-hero" />
      <span className="logo-word logo-word-hero">RIC League</span>
    </span>
  );
}
