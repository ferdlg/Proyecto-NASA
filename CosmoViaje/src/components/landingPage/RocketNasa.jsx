import { useEffect, useRef } from 'react';
import '../../assets/styles/components/landingPage/core/_rocket.css';

const FLIGHT_MS = 1800;
const CRUISE_MS = 1800;

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

const spiralFrames = ({ endDx, endDy, radiusMax, turns, steps, scale = 1, tumble = true }) => (
  Array.from({ length: steps + 1 }, (_, index) => {
    const progress = index / steps;
    const t = easeInOut(progress);
    const angle = t * turns;
    const radius = Math.sin(Math.PI * t) * radiusMax;
    const x = endDx * t + Math.cos(angle) * radius;
    const y = endDy * t + Math.sin(angle) * radius;
    const spin = tumble ? angle : Math.sin(t * Math.PI * 2) * 0.16;
    return {
      offset: progress,
      easing: 'linear',
      transform: `translate3d(${x}px, ${y}px, 0) rotate(${spin}rad) scale(${scale})`,
    };
  })
);

const RocketNasa = ({ mode, onZoomStart, onZoomEnd, onCruiseEnd, onClimb }) => {
  const imgRef = useRef(null);

  useEffect(() => {
    if (mode !== 'explore' && mode !== 'cruise') return undefined;
    const img = imgRef.current;
    if (!img) return undefined;

    let cancelled = false;
    const cruise = mode === 'cruise';
    const start = img.getBoundingClientRect();
    const sections = document.getElementById('landing__sections');
    const end = cruise || !sections ? null : sections.getBoundingClientRect();
    const container = img.parentElement;
    const frames = spiralFrames({
      endDx: ((end?.left ?? start.left) + (end?.width ?? start.width) / 2) - (start.left + start.width / 2),
      endDy: ((end?.top ?? start.top) + (end?.height ?? start.height) / 2) - (start.top + start.height / 2),
      radiusMax: Math.min(120, window.innerWidth * 0.2),
      turns: Math.PI * 4,
      steps: 48,
    });

    img.classList.add('rocket--flight');
    img.style.left = `${start.left}px`;
    img.style.top = `${start.top}px`;
    img.style.width = `${start.width}px`;
    img.style.height = `${start.height}px`;
    img.style.zIndex = '80';

    if (cruise && container) {
      container.style.minHeight = `${container.getBoundingClientRect().height}px`;
    } else {
      onZoomStart();
    }

    let frame = 0;
    let revealed = false;
    const started = performance.now();
    const climb = Math.min(150, Math.max(72, start.top - 28));
    const radiusMax = Math.min(84, window.innerWidth * 0.06);
    const driftX = ((window.innerWidth / 2) - (start.left + (start.width / 2))) * 0.42;

    const finishCruise = () => {
      if (cancelled) return;
      onCruiseEnd();
    };

    if (!cruise) {
      const motion = img.animate(frames, {
        duration: FLIGHT_MS,
        easing: 'linear',
        fill: 'forwards',
      });
      motion.finished.then(() => {
        if (!cancelled) onZoomEnd();
      }).catch(() => {});
    } else {
      const tick = (now) => {
        if (cancelled) return;
        const t = Math.min(1, (now - started) / CRUISE_MS);
        const climbT = Math.min(1, t / 0.55);
        const eased = 1 - ((1 - climbT) ** 3);
        const angle = eased * Math.PI * 2;
        const radius = Math.sin(Math.PI * climbT) * radiusMax;
        let climbY = (-climb * eased) + (Math.sin(angle) * radius * 0.55);
        const lowestTop = 150 - start.height;
        if (climbY < lowestTop) climbY = lowestTop;
        const climbX = (driftX * eased) + (Math.cos(angle) * radius);
        const scale = 1 + (0.08 * Math.sin(Math.PI * climbT));
        let x = climbX;
        let y = climbY;
        let drawnScale = scale;

        if (t >= 0.5 && !revealed) {
          revealed = true;
          if (container) container.style.minHeight = `${start.height}px`;
          onClimb();
        }

        if (t > 0.55 && container) {
          const settle = (t - 0.55) / 0.45;
          const blend = settle * settle * (3 - (2 * settle));
          const slot = container.getBoundingClientRect();
          const targetX = (slot.left + ((slot.width - start.width) / 2)) - start.left;
          const targetY = (slot.top + ((slot.height - start.height) / 2)) - start.top;
          x = climbX + ((targetX - climbX) * blend);
          y = climbY + ((targetY - climbY) * blend);
          drawnScale = scale + ((1 - scale) * blend);
        }

        img.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${Math.sin(angle) * 0.22}rad) scale(${drawnScale})`;
        if (t < 1) frame = window.requestAnimationFrame(tick);
        else finishCruise();
      };
      frame = window.requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      if (container) container.style.minHeight = '';
      img.getAnimations().forEach((animation) => animation.cancel());
      img.classList.remove('rocket--flight', 'rocket--lift');
      img.style.left = '';
      img.style.top = '';
      img.style.width = '';
      img.style.height = '';
      img.style.zIndex = '';
      img.style.transform = '';
    };
  }, [mode, onZoomStart, onZoomEnd, onCruiseEnd, onClimb]);

  return (
    <div className={mode ? 'rocket-container rocket-container--flight' : 'rocket-container'}>
      <img
        ref={imgRef}
        className="rocket"
        src="/assets/Images/pages/landing/cohete.svg"
        alt="Cohete"
      />
    </div>
  );
};

export default RocketNasa;
