import { useId } from 'react';

// Large, soft lotus used as a watermark inside cards. Pointed petals fan out
// from one base point; each petal is semi-transparent, so where they overlap
// the colour deepens, giving the layered look. Purely decorative.

// One pointed petal, base at (0,0), tip at (0,-length).
const petal = (length, width) =>
  `M0 0C${width} ${-length * 0.3} ${width * 0.75} ${-length * 0.72} 0 ${-length}` +
  `C${-width * 0.75} ${-length * 0.72} ${-width} ${-length * 0.3} 0 0Z`;

// [angle in degrees (0 = straight up), length, width]
const BACK_PETALS = [
  [-78, 150, 34],
  [-52, 178, 40],
  [52, 178, 40],
  [78, 150, 34],
];
const FRONT_PETALS = [
  [-64, 168, 36],
  [-34, 200, 44],
  [-12, 214, 46],
  [12, 214, 46],
  [34, 200, 44],
  [64, 168, 36],
  [0, 236, 50],
];

// `tone="dark"` = gold version for dark backgrounds (gold outlines, no glow).
const TONES = {
  light: { from: '#f3dcc0', to: '#d9b27a', glow: '#f6e2c8', stroke: '#fffaf3', strokeOpacity: 0.6 },
  dark: { from: '#8a6a3d', to: '#c6a36a', glow: null, stroke: '#c6a36a', strokeOpacity: 0.55 },
};

export default function LotusWatermark({ className = '', tone = 'light' }) {
  const t = TONES[tone];
  const id = useId();
  const petalFill = `url(#${id}-petal)`;
  return (
    <svg viewBox="-250 -250 500 270" aria-hidden="true" focusable="false" className={`overflow-visible ${className}`}>
      <defs>
        <linearGradient id={`${id}-petal`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={t.from} />
          <stop offset="1" stopColor={t.to} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={t.glow ?? '#000'} stopOpacity="0.9" />
          <stop offset="1" stopColor={t.glow ?? '#000'} stopOpacity="0" />
        </radialGradient>
      </defs>
      {t.glow && <ellipse cx="0" cy="-40" rx="260" ry="200" fill={`url(#${id}-glow)`} />}
      <g fill={petalFill} fillOpacity="0.28">
        {BACK_PETALS.map(([angle, l, w]) => (
          <path key={angle} d={petal(l, w)} transform={`rotate(${angle})`} />
        ))}
      </g>
      <g fill={petalFill} fillOpacity="0.4" stroke={t.stroke} strokeOpacity={t.strokeOpacity} strokeWidth="1.5">
        {FRONT_PETALS.map(([angle, l, w]) => (
          <path key={angle} d={petal(l, w)} transform={`rotate(${angle})`} />
        ))}
      </g>
    </svg>
  );
}
