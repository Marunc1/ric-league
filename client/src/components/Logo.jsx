/*
  Flat RIC mark (variant 4).
  Gold outer hexagon and a thin cyan inner line. No glow.
  Dark surfaces use theme text (#F5F7FB). The light variant uses navy
  letters (#070B12) for white backgrounds.
  Static favicon and social files repeat this geometry with the same hex values.
*/
const MONOGRAM =
  'M374 188L309 188L239 252L239 305Z M66 74L30 74L30 254L66 220Z M221 19L185 52L184 193L186 199L221 238Z M383 9L279 9L239 50L239 232L276 197L276 67L295 48L344 48Z M9 9L48 48L111 48L130 66L130 91L81 134L81 162L221 320L220 261L121 150L167 110L167 49L127 9Z';

const HEX_OUTER = '120.00,36.00 194.48,79.00 194.48,165.00 120.00,208.00 45.52,165.00 45.52,79.00';
const HEX_INNER = '120.00,41.80 189.46,81.90 189.46,162.10 120.00,202.20 50.54,162.10 50.54,81.90';

export function LogoMark({ className, variant = 'dark' }) {
  const ink = variant === 'light' ? 'var(--color-bg)' : 'var(--color-text)';
  return (
    <svg className={className || 'logo-mark'} viewBox="0 0 240 244" aria-hidden="true">
      <polygon points={HEX_OUTER} fill="none" stroke="var(--color-gold)" strokeWidth="5.5" strokeLinejoin="miter" />
      <polygon points={HEX_INNER} fill="none" stroke="var(--color-cyan)" strokeWidth="1.6" strokeLinejoin="miter" />
      <g transform="translate(56.4 68) scale(0.325)">
        <path fill={ink} fillRule="evenodd" d={MONOGRAM} />
      </g>
    </svg>
  );
}

export function LogoLockup({ variant = 'dark' }) {
  const light = variant === 'light';
  return (
    <span className={`logo-lockup${light ? ' logo-on-light' : ''}`}>
      <LogoMark variant={variant} />
      <span className="logo-word">RIC League</span>
    </span>
  );
}

export function LogoStack({ variant = 'dark' }) {
  const light = variant === 'light';
  return (
    <span className={`logo-stack${light ? ' logo-on-light' : ''}`}>
      <LogoMark className="logo-mark logo-mark-hero" variant={variant} />
      <span className="logo-word logo-word-hero">RIC League</span>
    </span>
  );
}
