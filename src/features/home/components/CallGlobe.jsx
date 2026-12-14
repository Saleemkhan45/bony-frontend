import { useEffect, useRef } from 'react';

const DEG = Math.PI / 180;
const DOT_COUNT = 1100;
const SWAY = 0.5; // radians either side of your city
const SWAY_PERIOD_MS = 14000;

function toVector(lat, lon) {
  const latR = lat * DEG;
  const lonR = lon * DEG;
  return [Math.cos(latR) * Math.sin(lonR), Math.sin(latR), Math.cos(latR) * Math.cos(lonR)];
}

// Evenly spread points on a sphere (Fibonacci lattice).
function buildDots(count) {
  const dots = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * index;
    dots.push([Math.cos(theta) * radius, y, Math.sin(theta) * radius]);
  }
  return dots;
}

// Direction of the sun right now (real subsolar point), used to shade night.
function sunVector(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = (date.getTime() - start) / 86400000;
  const declination = -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60;
  const longitude = -(utcHours - 12) * 15;
  return toVector(declination, longitude);
}

function slerp(a, b, t) {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  if (omega < 1e-4) {
    return a;
  }
  const sinOmega = Math.sin(omega);
  const wa = Math.sin((1 - t) * omega) / sinOmega;
  const wb = Math.sin(t * omega) / sinOmega;
  return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb];
}

/**
 * Dotted globe with the real day/night line, your city linked to the clock cities.
 * Drag to spin. Pauses off-screen; still frame for reduced motion.
 */
function CallGlobe({ cities = [], className = '' }) {
  const canvasRef = useRef(null);
  const citiesRef = useRef(cities);
  citiesRef.current = cities;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const context = canvas.getContext('2d');
    const dots = buildDots(DOT_COUNT);
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const home = citiesRef.current.find((city) => city.isYou);
    const baseRotation = home ? -home.lon * DEG + 0.35 : 0;
    // Tilt so your latitude sits a little above the centre of the globe.
    const tilt = (home ? Math.max(-50, Math.min(50, home.lat * 0.75)) : 15) * DEG;
    let rotation = baseRotation;
    let size = 0;
    let dpr = 1;
    let frameId = 0;
    let lastTime = 0;
    let isVisible = true;
    let drag = null;
    let velocity = 0;
    let sun = sunVector(new Date());
    let sunUpdatedAt = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = Math.min(rect.width, rect.height);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }

    function project(vector, radius, cx, cy) {
      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);
      const x = vector[0] * cosR + vector[2] * sinR;
      const z0 = -vector[0] * sinR + vector[2] * cosR;
      const y = vector[1] * Math.cos(tilt) - z0 * Math.sin(tilt);
      const z = vector[1] * Math.sin(tilt) + z0 * Math.cos(tilt);
      return { x: cx + x * radius, y: cy - y * radius, z };
    }

    function draw(time) {
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;
      const radius = (size / 2) * dpr * 0.86;
      context.clearRect(0, 0, width, height);

      // Soft atmosphere glow.
      const glow = context.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.18);
      glow.addColorStop(0, 'rgba(124, 108, 255, 0.22)');
      glow.addColorStop(1, 'rgba(124, 108, 255, 0)');
      context.fillStyle = glow;
      context.beginPath();
      context.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      context.fill();

      // Sphere body.
      const body = context.createRadialGradient(cx - radius * 0.35, cy - radius * 0.4, radius * 0.1, cx, cy, radius);
      body.addColorStop(0, '#2B2F5E');
      body.addColorStop(1, '#171A38');
      context.fillStyle = body;
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.fill();

      // Dots, warm on the day side and cool on the night side.
      const dotRadius = Math.max(1, radius / 190);
      for (const dot of dots) {
        const point = project(dot, radius, cx, cy);
        if (point.z <= 0) {
          continue;
        }
        const daylight = dot[0] * sun[0] + dot[1] * sun[1] + dot[2] * sun[2];
        const alpha = 0.18 + point.z * 0.62;
        context.fillStyle =
          daylight > 0.05
            ? `rgba(255, 214, 140, ${alpha})`
            : daylight > -0.05
              ? `rgba(220, 205, 255, ${alpha * 0.8})`
              : `rgba(150, 140, 255, ${alpha * 0.55})`;
        context.beginPath();
        context.arc(point.x, point.y, dotRadius, 0, Math.PI * 2);
        context.fill();
      }

      const list = citiesRef.current;
      const homeCity = list.find((city) => city.isYou);
      const homeVector = homeCity ? toVector(homeCity.lat, homeCity.lon) : null;

      // Arcs from your city to the others, with a small pulse travelling along each.
      if (homeVector) {
        list
          .filter((city) => !city.isYou)
          .forEach((city, index) => {
            const target = toVector(city.lat, city.lon);
            const steps = 48;
            let previous = null;
            context.lineWidth = 1.4 * dpr;
            for (let step = 0; step <= steps; step += 1) {
              const t = step / steps;
              const lift = 1 + 0.16 * Math.sin(Math.PI * t);
              const base = slerp(homeVector, target, t);
              const point = project([base[0] * lift, base[1] * lift, base[2] * lift], radius, cx, cy);
              if (previous && point.z > -0.05 && previous.z > -0.05) {
                context.strokeStyle = `rgba(245, 180, 59, ${0.18 + 0.5 * Math.max(0, point.z)})`;
                context.beginPath();
                context.moveTo(previous.x, previous.y);
                context.lineTo(point.x, point.y);
                context.stroke();
              }
              previous = point;
            }

            if (!reduceMotion) {
              const t = ((time / 2600 + index * 0.21) % 1 + 1) % 1;
              const lift = 1 + 0.16 * Math.sin(Math.PI * t);
              const base = slerp(homeVector, target, t);
              const point = project([base[0] * lift, base[1] * lift, base[2] * lift], radius, cx, cy);
              if (point.z > 0) {
                context.fillStyle = 'rgba(255, 236, 200, 0.95)';
                context.beginPath();
                context.arc(point.x, point.y, 2.2 * dpr, 0, Math.PI * 2);
                context.fill();
              }
            }
          });
      }

      // City markers.
      list.forEach((city) => {
        const point = project(toVector(city.lat, city.lon), radius, cx, cy);
        if (point.z <= 0) {
          return;
        }
        const color = city.isDay ? '245, 180, 59' : '185, 180, 255';
        const pulse = reduceMotion ? 0.5 : (time / 1600) % 1;
        context.strokeStyle = `rgba(${color}, ${0.6 * (1 - pulse)})`;
        context.lineWidth = 1.5 * dpr;
        context.beginPath();
        context.arc(point.x, point.y, (4 + pulse * 10) * dpr, 0, Math.PI * 2);
        context.stroke();
        context.fillStyle = `rgb(${color})`;
        context.beginPath();
        context.arc(point.x, point.y, (city.isYou ? 4.5 : 3.5) * dpr, 0, Math.PI * 2);
        context.fill();
        if (city.isYou) {
          context.fillStyle = '#fff';
          context.font = `600 ${12 * dpr}px "Plus Jakarta Sans", system-ui, sans-serif`;
          context.fillText('You', point.x + 9 * dpr, point.y + 4 * dpr);
        }
      });
    }

    function tick(time) {
      const delta = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0;
      lastTime = time;

      if (!drag) {
        if (Math.abs(velocity) > 0.0005) {
          rotation += velocity;
          velocity *= 0.94;
        } else if (!reduceMotion) {
          // Ease back toward a gentle sway around your city, taking the shortest way round.
          const target = baseRotation + SWAY * Math.sin((time / SWAY_PERIOD_MS) * Math.PI * 2);
          const difference = Math.atan2(Math.sin(target - rotation), Math.cos(target - rotation));
          rotation += difference * Math.min(1, delta * 1.5);
        }
      }

      if (time - sunUpdatedAt > 60000) {
        sun = sunVector(new Date());
        sunUpdatedAt = time;
      }

      draw(time);
      frameId = isVisible && (!reduceMotion || drag || Math.abs(velocity) > 0.0005) ? requestAnimationFrame(tick) : 0;
    }

    function start() {
      if (!frameId) {
        lastTime = 0;
        frameId = requestAnimationFrame(tick);
      }
    }

    function stop() {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }

    function handlePointerDown(event) {
      drag = { x: event.clientX, rotation };
      velocity = 0;
      canvas.setPointerCapture(event.pointerId);
      start();
    }

    function handlePointerMove(event) {
      if (!drag) {
        return;
      }
      const next = drag.rotation + ((event.clientX - drag.x) / Math.max(size, 1)) * Math.PI;
      velocity = next - rotation;
      rotation = next;
    }

    function handlePointerUp() {
      drag = null;
      start();
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting && document.visibilityState === 'visible';
      if (isVisible) {
        start();
      } else {
        stop();
      }
    });
    intersection.observe(canvas);

    function handleVisibility() {
      isVisible = document.visibilityState === 'visible';
      if (isVisible) {
        start();
      } else {
        stop();
      }
    }

    document.addEventListener('visibilitychange', handleVisibility);
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);

    resize();
    draw(performance.now());
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Globe showing your city linked to London, New York, Dubai, Singapore and Sydney, with today's day and night sides. Drag to spin."
      className={`block cursor-grab touch-pan-y active:cursor-grabbing ${className}`}
    />
  );
}

export default CallGlobe;
