import React, { useId } from 'react';
import {
  HEX_SHIELD_STATIONS,
  RHT_MONOGRAM_CONTOURS,
  type Vec2,
} from '../hero-3d/rhtLogoGeometry';

interface RhtLogo2DProps {
  className?: string;
}

const toSvgPoint = ([x, y]: Vec2): string => `${x.toFixed(3)},${(-y).toFixed(3)}`;

const toPolygonPoints = (pts: readonly Vec2[]): string => pts.map(toSvgPoint).join(' ');

const toClosedPath = (pts: readonly Vec2[]): string => {
  if (pts.length === 0) return '';
  const [first, ...rest] = pts;
  return `M${toSvgPoint(first)} ${rest.map((p) => `L${toSvgPoint(p)}`).join(' ')} Z`;
};

const SHIELD_FACETS = HEX_SHIELD_STATIONS.slice(0, -1).map((s0, idx) => {
  const s1 = HEX_SHIELD_STATIONS[idx + 1];
  return {
    id: s0.id,
    outerQuad: toPolygonPoints([s0.outer, s0.crest, s1.crest, s1.outer]),
    innerQuad: toPolygonPoints([s0.crest, s0.inner, s1.inner, s1.crest]),
    outerColor: s0.outerFrontColor || '#5f7f98',
    innerColor: s0.innerFrontColor || '#2e4f6b',
  };
});

const OUTER_V_FACETS: ReadonlyArray<{ id: string; points: string; color: string }> = [
  // Left wing — brushed Arctic silver-titanium
  {
    id: 'vl-upper-outer',
    points: toPolygonPoints([
      [-0.56, -0.34],
      [-0.30, -0.71],
      [-0.25, -0.67],
      [-0.46, -0.38],
    ]),
    color: '#eef4f8',
  },
  {
    id: 'vl-upper-inner',
    points: toPolygonPoints([
      [-0.46, -0.38],
      [-0.25, -0.67],
      [-0.19, -0.63],
      [-0.36, -0.39],
    ]),
    color: '#b4c7d3',
  },
  {
    id: 'vl-lower-outer',
    points: toPolygonPoints([
      [-0.30, -0.71],
      [0.0, -1.14],
      [0.0, -1.0],
      [-0.25, -0.67],
    ]),
    color: '#d4e0e8',
  },
  {
    id: 'vl-lower-inner',
    points: toPolygonPoints([
      [-0.25, -0.67],
      [0.0, -1.0],
      [0.0, -0.85],
      [-0.19, -0.63],
    ]),
    color: '#88a4b8',
  },
  // Right wing — metallic fjord steel-blue
  {
    id: 'vr-upper-outer',
    points: toPolygonPoints([
      [0.56, -0.34],
      [0.30, -0.71],
      [0.25, -0.67],
      [0.46, -0.38],
    ]),
    color: '#7395ae',
  },
  {
    id: 'vr-upper-inner',
    points: toPolygonPoints([
      [0.46, -0.38],
      [0.25, -0.67],
      [0.19, -0.63],
      [0.36, -0.39],
    ]),
    color: '#466a87',
  },
  {
    id: 'vr-lower-outer',
    points: toPolygonPoints([
      [0.30, -0.71],
      [0.0, -1.14],
      [0.0, -1.0],
      [0.25, -0.67],
    ]),
    color: '#527794',
  },
  {
    id: 'vr-lower-inner',
    points: toPolygonPoints([
      [0.25, -0.67],
      [0.0, -1.0],
      [0.0, -0.85],
      [0.19, -0.63],
    ]),
    color: '#2c4d6a',
  },
];

const CORE_PATH = toClosedPath(RHT_MONOGRAM_CONTOURS.innerCoreBackplate);
const BEZEL_PATH = `${toClosedPath(RHT_MONOGRAM_CONTOURS.innerBezelOuter)} ${toClosedPath(
  RHT_MONOGRAM_CONTOURS.innerBezelHole
)}`;
const R_PATH = `${toClosedPath(RHT_MONOGRAM_CONTOURS.rWithInnerVOuter)} ${toClosedPath(
  RHT_MONOGRAM_CONTOURS.rCounterHole
)}`;
const H_PATH = toClosedPath(RHT_MONOGRAM_CONTOURS.hLetter);
const T_PATH = toClosedPath(RHT_MONOGRAM_CONTOURS.tLetter);

/**
 * Exact 2D vector rendition of the faceted 3D RHT Ventures shield emblem,
 * derived directly from the shared geometry topology in rhtLogoGeometry.ts.
 */
export const RhtLogo2D: React.FC<RhtLogo2DProps> = ({ className = 'w-[35px] h-[34px]' }) => {
  const uid = useId().replace(/:/g, '');
  const coreGradId = `rht2d-core-${uid}`;
  const bezelGradId = `rht2d-bezel-${uid}`;
  const silverGradId = `rht2d-silver-${uid}`;

  return (
    <svg
      viewBox="-1.18 -1.10 2.36 2.30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={coreGradId} x1="0" y1="-0.85" x2="0" y2="0.90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#28384c" />
          <stop offset="55%" stopColor="#1d2c3f" />
          <stop offset="100%" stopColor="#121e2d" />
        </linearGradient>
        <linearGradient id={bezelGradId} x1="-0.9" y1="-0.8" x2="0.9" y2="0.9" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a8bfcf" />
          <stop offset="50%" stopColor="#6988a0" />
          <stop offset="100%" stopColor="#3c5b75" />
        </linearGradient>
        <linearGradient id={silverGradId} x1="0" y1="-0.46" x2="0" y2="0.72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5f8fb" />
          <stop offset="48%" stopColor="#dce5ec" />
          <stop offset="100%" stopColor="#b7c6d2" />
        </linearGradient>
      </defs>

      {/* Recessed dark anodized shield core */}
      <path d={CORE_PATH} fill={`url(#${coreGradId})`} />

      {/* Machined satin metallic inner bezel */}
      <path d={BEZEL_PATH} fill={`url(#${bezelGradId})`} fillRule="evenodd" />

      {/* Faceted hexagonal shield ring (exact 15-station champagne, steel & arctic facets) */}
      <g strokeLinejoin="round">
        {SHIELD_FACETS.map((f) => (
          <React.Fragment key={f.id}>
            <polygon
              points={f.outerQuad}
              fill={f.outerColor}
              stroke={f.outerColor}
              strokeWidth="0.012"
            />
            <polygon
              points={f.innerQuad}
              fill={f.innerColor}
              stroke={f.innerColor}
              strokeWidth="0.012"
            />
          </React.Fragment>
        ))}
      </g>

      {/* Chiseled dual-tone outer V chevron */}
      <g strokeLinejoin="round">
        {OUTER_V_FACETS.map((f) => (
          <polygon
            key={f.id}
            points={f.points}
            fill={f.color}
            stroke={f.color}
            strokeWidth="0.01"
          />
        ))}
      </g>

      {/* Brushed ice-titanium RHT monogram + integrated inner V */}
      <g
        fill={`url(#${silverGradId})`}
        stroke="#0f1e30"
        strokeWidth="0.042"
        strokeLinejoin="round"
        style={{ paintOrder: 'stroke fill' }}
      >
        <path d={R_PATH} fillRule="evenodd" />
        <path d={H_PATH} />
        <path d={T_PATH} />
      </g>
    </svg>
  );
};
