export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="games-grid" aria-busy="true" aria-label="Cargando videojuegos">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="skeleton skeleton-card" />
      ))}
    </div>
  );
}
