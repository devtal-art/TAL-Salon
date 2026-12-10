import { useId } from 'react';

// Which way to mirror the drawing so the ribbons come in from that corner.
const CORNERS = {
  'top-left': '',
  'top-right': '-scale-x-100',
  'bottom-left': '-scale-y-100',
  'bottom-right': '-scale-100',
};

// `tone="dark"` = gold version for dark backgrounds.
const TONES = {
  light: { ribbon: '#ffffff', ribbonOpacity: 0.85, shade: '#e8c9a4', shadeOpacity: 0.45, line: '#ffffff', lineOpacity: 0.9, accent: '#d9b27a', accentOpacity: 0.25 },
  // Kept very faint so text on dark backgrounds stays easy to read.
  dark: { ribbon: '#c6a36a', ribbonOpacity: 0.07, shade: '#c6a36a', shadeOpacity: 0.045, line: '#c6a36a', lineOpacity: 0.12, accent: '#c6a36a', accentOpacity: 0.08 },
};

// Soft "silk" background: broad sweeping ribbons that drift in from a corner,
// with fine highlight lines along their edges. Place inside a `relative
// isolate overflow-hidden` parent and position it there. Purely decorative.
export default function SilkWaves({ className = '', corner = 'top-left', tone = 'light' }) {
  const t = TONES[tone];
  const id = useId();
  const ribbon = `${id}-ribbon`;
  const shade = `${id}-shade`;
  return (
    <svg
      viewBox="0 0 600 600"
      fill="none"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMinYMin slice"
      className={`${CORNERS[corner]} ${className}`}
    >
      <defs>
        <linearGradient id={ribbon} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.ribbon} stopOpacity={t.ribbonOpacity} />
          <stop offset="1" stopColor={t.ribbon} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={shade} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.shade} stopOpacity={t.shadeOpacity} />
          <stop offset="1" stopColor={t.shade} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* wide ribbons */}
      <path d="M0 330C120 250 210 120 250 0H420C350 170 190 330 0 420Z" fill={`url(#${ribbon})`} />
      <path d="M0 470C170 380 330 210 430 0H520C420 250 220 430 0 540Z" fill={`url(#${shade})`} />
      <path d="M0 200C70 150 120 80 140 0H230C190 120 110 200 0 260Z" fill={`url(#${shade})`} />
      {/* fine highlight lines */}
      <g stroke={t.line} strokeOpacity={t.lineOpacity} strokeWidth="1.5">
        <path d="M0 330C120 250 210 120 250 0" />
        <path d="M0 420C190 330 350 170 420 0" />
      </g>
      <g stroke={t.accent} strokeOpacity={t.accentOpacity} strokeWidth="1">
        <path d="M0 470C170 380 330 210 430 0" />
        <path d="M0 260C110 200 190 120 230 0" />
      </g>
    </svg>
  );
}
