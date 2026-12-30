const items = ['Made for Figma', 'Runs locally', 'No uploads', 'Built by designers', 'Free to start', 'Honest limits', 'Regular updates', 'One job, done well'];

function Group({ hidden }: { hidden?: boolean }) {
  return (
    <div className="marquee-group" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <span key={item} className="flex items-center gap-10">
          {item}
          <span className="sep" />
        </span>
      ))}
    </div>
  );
}

/** Solid purple band with benefits scrolling left forever (two identical halves, translated by -50%). */
export function Marquee() {
  return (
    <div className="marquee" role="region" aria-label="Highlights">
      <div className="marquee-track">
        <Group />
        <Group hidden />
        <Group hidden />
        <Group hidden />
      </div>
    </div>
  );
}
