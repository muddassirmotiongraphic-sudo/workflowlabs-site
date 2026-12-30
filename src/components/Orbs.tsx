/** Soft floating glow orbs and a drifting grid, used behind heroes. */
export function Orbs({ grid = true }: { grid?: boolean }) {
  return (
    <div className="orbs" aria-hidden="true">
      {grid && <div className="grid-bg" />}
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="orb orb-c" />
    </div>
  );
}
