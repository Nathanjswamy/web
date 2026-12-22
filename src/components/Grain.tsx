export default function Grain() {
  return (
    <div className="grain" aria-hidden="true">
      <svg>
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" opacity="0.17" />
      </svg>
    </div>
  )
}
