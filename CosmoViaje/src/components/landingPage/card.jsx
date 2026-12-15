import { useEffect, useRef } from 'react';
import "../../assets/styles/components/_card.css";
import { Link } from 'react-router-dom';

export default function BasicCard({ name, description, path, onExplore, riseDelay = 0, disabled = false, tone, revealed = false }) {
  const cardRef = useRef(null);

  useEffect(() => {
    if (!revealed) return undefined;
    const card = cardRef.current;
    if (!card) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      card.classList.add('card--visible');
      return undefined;
    }
    const frame = window.requestAnimationFrame(() => card.classList.add('card--visible'));
    return () => window.cancelAnimationFrame(frame);
  }, [revealed]);

  const startExplore = (event) => {
    if (disabled || !onExplore) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onExplore(path);
  };

  const toneClass = tone ? ` card--${tone}` : '';

  return (
    <div
      ref={cardRef}
      className={`card card--rise${disabled ? ' card--disabled' : ''}${toneClass}`}
      style={{ '--rise-delay': `${riseDelay}ms` }}
      aria-disabled={disabled || undefined}
    >
      <div className="planet-icon">
        <div className="planet"></div>
        <div className="ring"></div>
      </div>
      <h2>{name}</h2>
      <p>{description}</p>
      {disabled ? (
        <button type="button" className="explore-button" disabled>No disponible</button>
      ) : (
        <Link to={path} className="explore-button" onClick={startExplore}>Explorar</Link>
      )}
    </div>
  );
}
