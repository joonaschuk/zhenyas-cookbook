/** Small inline glyphs. Blocky on purpose — square caps and flat corners, so
 *  they sit next to the pixel headings without looking like a different app. */

export function PotMark({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <g fill="currentColor">
        {/* steam */}
        <rect x="6" y="1" width="1" height="1" />
        <rect x="10" y="1" width="1" height="1" />
        <rect x="5" y="2" width="1" height="1" />
        <rect x="9" y="2" width="1" height="1" />
        <rect x="13" y="2" width="1" height="1" />
        <rect x="6" y="3" width="1" height="1" />
        <rect x="10" y="3" width="1" height="1" />
        <rect x="14" y="3" width="1" height="1" />
        {/* lid */}
        <rect x="9" y="5" width="2" height="1" />
        <rect x="5" y="6" width="10" height="1" />
        {/* rim */}
        <rect x="2" y="8" width="16" height="2" />
        {/* handles */}
        <rect x="0" y="11" width="2" height="2" />
        <rect x="18" y="11" width="2" height="2" />
        {/* body */}
        <rect x="3" y="10" width="1" height="7" />
        <rect x="16" y="10" width="1" height="7" />
        <rect x="3" y="17" width="14" height="1" />
      </g>
    </svg>
  );
}

export function ArrowLeft({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M10 2 4 8l6 6"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function CameraMark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M2 6h4l1.5-2h5L14 6h4v10H2V6Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="miter"
      />
      <circle cx="10" cy="11" r="3" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function GalleryMark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2" y="3" width="16" height="14" stroke="currentColor" strokeWidth="2" />
      <path d="m3 14 4-4 3 3 3-4 4 5" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
    </svg>
  );
}
