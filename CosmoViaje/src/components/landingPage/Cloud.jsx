import { useEffect, useRef } from 'react';
import '../../assets/styles/components/landingPage/core/_cloud.css';

const CRUISE_MS = 1800;
const PUFF_MS = 520;

const CLOUDS = [
  { depth: 'far', duration: '46s', delay: '-8s', bob: '9s', bobDelay: '0s', rest: '4%' },
  { depth: 'mid', duration: '34s', delay: '-20s', bob: '7s', bobDelay: '-2s', rest: '28%' },
  { depth: 'near', duration: '26s', delay: '-6s', bob: '6s', bobDelay: '-1s', rest: '58%' },
  { depth: 'far', duration: '52s', delay: '-30s', bob: '10s', bobDelay: '-4s', rest: '72%' },
  { depth: 'mid', duration: '30s', delay: '-14s', bob: '8s', bobDelay: '-3s', rest: '12%' },
  { depth: 'near', duration: '22s', delay: '-18s', bob: '5.5s', bobDelay: '-2.5s', rest: '84%' },
];

const Cloud = ({ launch = false }) => {
  const bandRef = useRef(null);

  const onMove = (event) => {
    const band = bandRef.current;
    if (!band) return;
    const rect = band.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    band.style.setProperty('--cloud-x', x.toFixed(3));
    band.style.setProperty('--cloud-y', y.toFixed(3));
  };

  const onLeave = () => {
    const band = bandRef.current;
    if (!band) return;
    band.style.setProperty('--cloud-x', '0');
    band.style.setProperty('--cloud-y', '0');
  };

  useEffect(() => {
    if (!launch) return undefined;
    const band = bandRef.current;
    const rocket = document.querySelector('img.rocket');
    if (!band || !rocket) return undefined;

    const items = [...band.querySelectorAll('.cloud-band__item')];
    let frame = 0;
    const started = performance.now();
    const birth = items.map(() => null);

    const readFlame = () => {
      const box = rocket.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.bottom - 8 };
    };

    const tick = (now) => {
      const elapsed = now - started;
      const flame = readFlame();
      items.forEach((item, index) => {
        const local = elapsed - index * 90;
        if (local < 0) return;
        const generation = Math.floor(local / PUFF_MS);
        const startAt = index * 90 + generation * PUFF_MS;
        if (startAt > CRUISE_MS - PUFF_MS) return;
        if (!birth[index] || birth[index].generation !== generation) {
          birth[index] = {
            generation,
            spread: (index % 2 === 0 ? -1 : 1) * (6 + (index % 3) * 12),
          };
          item.classList.add('cloud-band__item--exhaust');
        }
        const progress = (local % PUFF_MS) / PUFF_MS;
        const visible = progress > 0.04 && progress < 0.94;
        const fall = progress * (56 + (index % 3) * 26);
        const sway = birth[index].spread * progress;
        const fade = visible
          ? Math.min(progress / 0.16, (0.94 - progress) / 0.28)
          : 0;
        item.style.transformOrigin = 'center top';
        item.style.transform = `translate3d(${flame.x + sway}px, ${flame.y - 26 + fall}px, 0) translate(-50%, 0) scale(${0.34 + progress * 0.9})`;
        item.style.opacity = `${Math.max(0, fade)}`;
      });
      if (elapsed < CRUISE_MS) frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      items.forEach((item) => {
        item.classList.remove('cloud-band__item--exhaust');
        item.style.left = '';
        item.style.top = '';
        item.style.transform = '';
        item.style.transformOrigin = '';
        item.style.opacity = '';
      });
    };
  }, [launch]);

  return (
    <div
      className="cloud-band"
      ref={bandRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      aria-hidden="true"
    >
      {CLOUDS.map((cloud, index) => (
        <span
          key={index}
          className={`cloud-band__item cloud-band__item--${cloud.depth}`}
          style={{
            animationDuration: cloud.duration,
            animationDelay: cloud.delay,
            '--rest-x': cloud.rest,
          }}
        >
          <span
            className="cloud-band__float"
            style={{ animationDuration: cloud.bob, animationDelay: cloud.bobDelay }}
          >
            <img
              className="cloud-band__cloud"
              src="/assets/Images/pages/landing/cloud.svg"
              alt=""
            />
          </span>
        </span>
      ))}
    </div>
  );
};

export default Cloud;
