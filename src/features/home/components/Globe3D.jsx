import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const DEG = Math.PI / 180;

function toVector(lat, lon, radius = 1) {
  const latR = lat * DEG;
  const lonR = lon * DEG;
  return new THREE.Vector3(
    Math.cos(latR) * Math.sin(lonR) * radius,
    Math.sin(latR) * radius,
    Math.cos(latR) * Math.cos(lonR) * radius,
  );
}

function sunDirection(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = (date.getTime() - start) / 86400000;
  const declination = -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60;
  return toVector(declination, -(utcHours - 12) * 15).normalize();
}

function fibonacciPoints(count, radius) {
  const positions = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * index;
    positions[index * 3] = Math.cos(theta) * r * radius;
    positions[index * 3 + 1] = y * radius;
    positions[index * 3 + 2] = Math.sin(theta) * r * radius;
  }
  return positions;
}

const SPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vNormalV;
  void main() {
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vNormalV = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uSun;
  varying vec3 vNormalW;
  varying vec3 vNormalV;
  void main() {
    float day = smoothstep(-0.15, 0.35, dot(vNormalW, uSun));
    vec3 night = vec3(0.075, 0.082, 0.19);
    vec3 dayColor = vec3(0.17, 0.18, 0.38);
    float rim = pow(1.0 - max(dot(vNormalV, vec3(0.0, 0.0, 1.0)), 0.0), 2.5);
    vec3 color = mix(night, dayColor, day) + rim * vec3(0.45, 0.4, 1.0) * 0.6;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormalV;
  void main() {
    vNormalV = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  varying vec3 vNormalV;
  void main() {
    float intensity = pow(0.72 - dot(vNormalV, vec3(0.0, 0.0, 1.0)), 3.0);
    gl_FragColor = vec4(0.49, 0.42, 1.0, 1.0) * intensity * 1.6;
  }
`;

const DOTS_VERTEX = /* glsl */ `
  uniform float uSize;
  uniform vec3 uSun;
  varying float vDay;
  varying float vFacing;
  void main() {
    vec3 worldNormal = normalize(mat3(modelMatrix) * position);
    vDay = dot(worldNormal, uSun);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vFacing = normalize(mat3(modelViewMatrix) * position).z;
    gl_PointSize = uSize * (3.2 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const DOTS_FRAGMENT = /* glsl */ `
  varying float vDay;
  varying float vFacing;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    vec3 warm = vec3(1.0, 0.82, 0.52);
    vec3 cool = vec3(0.6, 0.56, 1.0);
    vec3 color = mix(cool, warm, smoothstep(-0.05, 0.2, vDay));
    float alpha = (0.25 + 0.75 * smoothstep(0.0, 0.6, vFacing)) * mix(0.55, 1.0, smoothstep(-0.05, 0.2, vDay));
    gl_FragColor = vec4(color, alpha);
  }
`;

const ARC_VERTEX = /* glsl */ `
  varying float vT;
  void main() {
    vT = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ARC_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOffset;
  uniform float uReveal;
  varying float vT;
  void main() {
    if (vT > uReveal) discard;
    float head = fract(uTime * 0.28 + uOffset);
    float d = vT - head;
    float pulse = exp(-pow(d * 14.0, 2.0)) + exp(-pow((d + 1.0) * 14.0, 2.0));
    vec3 base = vec3(0.96, 0.7, 0.23);
    gl_FragColor = vec4(base + pulse * vec3(0.5, 0.45, 0.35), 0.35 + pulse * 0.65);
  }
`;

/**
 * WebGL globe. `progressRef.current` (0 → 1, the hero's scroll progress) zooms and turns it.
 * Pauses off-screen and in background tabs; draws a still frame for reduced motion.
 */
function Globe3D({ cities = [], progressRef, className = '', onReady }) {
  const mountRef = useRef(null);
  const citiesRef = useRef(cities);
  citiesRef.current = cities;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) {
      return undefined;
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const isSmall = window.innerWidth < 640;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 1.75));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 4.4);

    const home = citiesRef.current.find((city) => city.isYou) ?? { lat: 20, lon: 0 };
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.x = Math.max(-50, Math.min(50, home.lat * 0.75)) * DEG;
    const spinGroup = new THREE.Group();
    const baseSpin = -home.lon * DEG + 0.35;
    spinGroup.rotation.y = baseSpin;
    tiltGroup.add(spinGroup);
    scene.add(tiltGroup);

    const sunUniform = { value: sunDirection(new Date()) };
    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    // Planet body.
    const sphere = new THREE.Mesh(
      track(new THREE.SphereGeometry(1, 64, 64)),
      track(new THREE.ShaderMaterial({ vertexShader: SPHERE_VERTEX, fragmentShader: SPHERE_FRAGMENT, uniforms: { uSun: sunUniform } })),
    );
    spinGroup.add(sphere);

    // Glowing atmosphere behind it.
    const atmosphere = new THREE.Mesh(
      track(new THREE.SphereGeometry(1.18, 48, 48)),
      track(
        new THREE.ShaderMaterial({
          vertexShader: ATMOSPHERE_VERTEX,
          fragmentShader: ATMOSPHERE_FRAGMENT,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
        }),
      ),
    );
    scene.add(atmosphere);

    // Dot shell.
    const dotGeometry = track(new THREE.BufferGeometry());
    dotGeometry.setAttribute('position', new THREE.BufferAttribute(fibonacciPoints(isSmall ? 2600 : 5200, 1.004), 3));
    const dotMaterial = track(
      new THREE.ShaderMaterial({
        vertexShader: DOTS_VERTEX,
        fragmentShader: DOTS_FRAGMENT,
        uniforms: { uSize: { value: (isSmall ? 3.4 : 2.8) * renderer.getPixelRatio() }, uSun: sunUniform },
        transparent: true,
        depthWrite: false,
      }),
    );
    spinGroup.add(new THREE.Points(dotGeometry, dotMaterial));

    // Cities, pulse rings and arcs.
    const pulseRings = [];
    const arcMaterials = [];
    const homeVector = toVector(home.lat, home.lon);
    const markerGeometry = track(new THREE.SphereGeometry(0.018, 16, 16));
    const ringGeometry = track(new THREE.RingGeometry(0.03, 0.038, 40));

    citiesRef.current.forEach((city, index) => {
      const position = toVector(city.lat, city.lon, 1.01);
      const color = city.isDay ? 0xf5b43b : 0xb9b4ff;

      const marker = new THREE.Mesh(markerGeometry, track(new THREE.MeshBasicMaterial({ color })));
      marker.position.copy(position);
      if (city.isYou) {
        marker.scale.setScalar(1.5);
      }
      spinGroup.add(marker);

      const ringMaterial = track(new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.position.copy(position);
      ring.lookAt(position.clone().multiplyScalar(2));
      spinGroup.add(ring);
      pulseRings.push({ ring, material: ringMaterial, offset: index * 0.37 });

      if (!city.isYou) {
        const target = toVector(city.lat, city.lon);
        const points = [];
        for (let step = 0; step <= 64; step += 1) {
          const t = step / 64;
          const point = new THREE.Vector3().copy(homeVector).lerp(target, t).normalize();
          point.multiplyScalar(1.01 + 0.22 * Math.sin(Math.PI * t) * homeVector.distanceTo(target) * 0.6);
          points.push(point);
        }
        const curve = new THREE.CatmullRomCurve3(points);
        const arcMaterial = track(
          new THREE.ShaderMaterial({
            vertexShader: ARC_VERTEX,
            fragmentShader: ARC_FRAGMENT,
            uniforms: { uTime: { value: 0 }, uOffset: { value: index * 0.21 }, uReveal: { value: reduceMotion ? 1 : 0 } },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        arcMaterials.push(arcMaterial);
        spinGroup.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 96, isSmall ? 0.006 : 0.0045, 6, false)), arcMaterial));
      }
    });

    // Sizing.
    function resize() {
      const { clientWidth, clientHeight } = mount;
      if (!clientWidth || !clientHeight) {
        return;
      }
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    }
    const resizeObserver = new ResizeObserver(() => {
      resize();
      render(performance.now());
    });
    resizeObserver.observe(mount);
    resize();

    // Interaction: drag to spin, pointer parallax.
    let dragSpin = 0;
    let dragStartX = 0;
    let dragStartSpin = 0;
    let isDragging = false;
    let velocity = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    function onPointerDown(event) {
      isDragging = true;
      dragStartX = event.clientX;
      dragStartSpin = dragSpin;
      velocity = 0;
      renderer.domElement.setPointerCapture(event.pointerId);
      start();
    }
    function onPointerMove(event) {
      const rect = mount.getBoundingClientRect();
      pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      if (isDragging) {
        const next = dragStartSpin + ((event.clientX - dragStartX) / rect.width) * Math.PI;
        velocity = next - dragSpin;
        dragSpin = next;
      }
      start();
    }
    function onPointerUp() {
      isDragging = false;
    }
    function onPointerLeave() {
      pointer.tx = 0;
      pointer.ty = 0;
    }
    const canvas = renderer.domElement;
    canvas.style.touchAction = 'pan-y';
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);

    // Loop.
    let frameId = 0;
    let isVisible = true;
    let lastTime = 0;
    let startedAt = 0;
    let lastSunUpdate = 0;

    function render(time) {
      const progress = progressRef?.current ?? 0;
      const elapsed = (time - startedAt) / 1000;

      if (!isDragging) {
        if (Math.abs(velocity) > 0.0004) {
          dragSpin += velocity;
          velocity *= 0.94;
        } else if (!reduceMotion) {
          // Drift back toward your city with a slow sway.
          const target = 0.4 * Math.sin(elapsed * 0.35);
          dragSpin += (target - dragSpin) * 0.02;
        }
      }

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      spinGroup.rotation.y = baseSpin + dragSpin + progress * 1.4;
      tiltGroup.rotation.z = pointer.x * -0.05;
      camera.position.x = pointer.x * 0.25;
      camera.position.y = -pointer.y * 0.18 + progress * 0.4;
      camera.position.z = 4.4 - progress * 1.3;
      camera.lookAt(0, progress * 0.25, 0);

      // Intro: globe grows in and arcs draw out from your city.
      const intro = reduceMotion ? 1 : Math.min(1, elapsed / 1.6);
      const eased = 1 - Math.pow(1 - intro, 3);
      tiltGroup.scale.setScalar(0.82 + 0.18 * eased);
      atmosphere.scale.setScalar(0.82 + 0.18 * eased);

      arcMaterials.forEach((material, index) => {
        material.uniforms.uTime.value = elapsed;
        if (!reduceMotion) {
          material.uniforms.uReveal.value = Math.min(1, Math.max(0, (elapsed - 0.6 - index * 0.15) / 1.2));
        }
      });

      pulseRings.forEach(({ ring, material, offset }) => {
        const phase = reduceMotion ? 0.4 : (elapsed * 0.6 + offset) % 1;
        ring.scale.setScalar(1 + phase * 2.4);
        material.opacity = 0.8 * (1 - phase);
      });

      if (time - lastSunUpdate > 60000) {
        sunUniform.value.copy(sunDirection(new Date()));
        lastSunUpdate = time;
      }

      renderer.render(scene, camera);
    }

    function tick(time) {
      if (!startedAt) {
        startedAt = time;
      }
      lastTime = time;
      render(time);
      const keepGoing = isVisible && (!reduceMotion || isDragging || Math.abs(velocity) > 0.0004);
      frameId = keepGoing ? requestAnimationFrame(tick) : 0;
    }

    function start() {
      if (!frameId && isVisible) {
        frameId = requestAnimationFrame(tick);
      }
    }
    function stop() {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }

    const intersection = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting && document.visibilityState === 'visible';
      if (isVisible) {
        start();
      } else {
        stop();
      }
    });
    intersection.observe(mount);
    function onVisibility() {
      isVisible = document.visibilityState === 'visible';
      if (isVisible) {
        start();
      } else {
        stop();
      }
    }
    document.addEventListener('visibilitychange', onVisibility);

    // Reduced motion: re-render on scroll so the zoom still follows the page.
    function onScroll() {
      if (reduceMotion && !frameId) {
        render(lastTime || performance.now());
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    start();
    onReady?.();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', onScroll);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((item) => item.dispose?.());
      renderer.dispose();
      canvas.remove();
    };
    // City day/night colours are read once at mount; the clock list beside it updates live.
  }, []);

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="3D globe showing your city linked to London, New York, Dubai, Singapore and Sydney, with today's day and night sides. Drag to spin."
      className={className}
    />
  );
}

export default Globe3D;
