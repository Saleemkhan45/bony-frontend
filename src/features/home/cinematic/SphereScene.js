import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/*
 * The MeetSphere WebGL scene: one glowing communication orb, participant cards,
 * connection lines, a voice waveform, a hexagonal shield and a particle field.
 * Nothing here knows about scrolling: GSAP tweens the numbers in `state`
 * and the render loop reads them every frame.
 */

const NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){float a=0.5;float s=0.0;for(int i=0;i<5;i++){s+=a*snoise(p);p*=2.03;a*=0.5;}return s;}
`;

const CYAN = new THREE.Color('#2EE6F0');
const VIOLET = new THREE.Color('#8B5CF6');
const ELECTRIC = new THREE.Color('#4F6BFF');

const PEOPLE = [
  { name: 'Amelia', place: 'London', initials: 'A', from: '#4F6BFF', to: '#2EE6F0' },
  { name: 'Kenji', place: 'Tokyo', initials: 'K', from: '#8B5CF6', to: '#4F6BFF' },
  { name: 'Sara', place: 'Karachi', initials: 'S', from: '#0EA5B7', to: '#4F6BFF' },
  { name: 'Diego', place: 'New York', initials: 'D', from: '#6D28D9', to: '#C026D3' },
  { name: 'Lina', place: 'Berlin', initials: 'L', from: '#2563EB', to: '#8B5CF6' },
  { name: 'Tomi', place: 'Lagos', initials: 'T', from: '#0891B2', to: '#22C55E' },
];

// Loose positions around the hero headline, then a hexagon around the orb.
const HERO_SLOTS = [
  [-4.6, 1.5, -1.2],
  [4.5, 1.7, -0.8],
  [-5.4, -0.6, 0.2],
  [5.3, -0.4, -0.2],
  [-3.4, 3.0, -2.6],
  [3.6, 3.1, -3],
];
const ORBIT_SLOTS = Array.from({ length: 6 }, (_, index) => {
  const angle = (index / 6) * Math.PI * 2 + Math.PI / 6;
  return [Math.cos(angle) * 3.1, Math.sin(angle) * 2.05, (index % 2 ? -0.6 : 0.5)];
});

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function makeCardTexture(person) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  roundedRect(ctx, 4, 4, 504, 312, 34);
  ctx.save();
  ctx.clip();
  const bg = ctx.createLinearGradient(0, 0, 512, 320);
  bg.addColorStop(0, '#0C1230');
  bg.addColorStop(1, '#070A1A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 320);

  const glow = ctx.createRadialGradient(256, 150, 10, 256, 150, 260);
  glow.addColorStop(0, `${person.to}55`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 320);

  // Avatar
  const avatar = ctx.createLinearGradient(196, 70, 316, 190);
  avatar.addColorStop(0, person.from);
  avatar.addColorStop(1, person.to);
  ctx.fillStyle = avatar;
  ctx.beginPath();
  ctx.arc(256, 135, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.font = '600 58px Sora, Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(person.initials, 256, 138);

  // Name plate
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundedRect(ctx, 22, 248, 260, 46, 23);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 24px Manrope, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(person.name, 44, 272);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '500 20px Manrope, sans-serif';
  ctx.fillText(person.place, 44 + ctx.measureText(person.name).width * 1.2 + 14, 272);

  // Speaking bars
  ctx.fillStyle = '#2EE6F0';
  [14, 26, 18].forEach((height, index) => {
    roundedRect(ctx, 438 + index * 14, 272 - height / 2, 8, height, 4);
    ctx.fill();
  });
  ctx.restore();

  // Glass edge
  roundedRect(ctx, 4, 4, 504, 312, 34);
  ctx.lineWidth = 3;
  const edge = ctx.createLinearGradient(0, 0, 512, 320);
  edge.addColorStop(0, 'rgba(255,255,255,0.55)');
  edge.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  edge.addColorStop(1, 'rgba(46,230,240,0.45)');
  ctx.strokeStyle = edge;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export class SphereScene {
  constructor(canvas, state, { reducedMotion = false, isSmall = false } = {}) {
    this.canvas = canvas;
    this.state = state;
    this.reducedMotion = reducedMotion;
    this.isSmall = isSmall;
    this.pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    this.active = true;
    this.frame = 0;
    this.clock = new THREE.Clock();
    this.disposables = [];

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !isSmall, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 1.75));
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

    this.buildOrb();
    this.buildParticles();
    this.buildCards();
    this.buildWaveform();
    this.buildShield();
    this.buildRing();

    // Bloom makes the orb, lines and particles actually glow. Desktop only: phones keep the plain render for battery.
    if (!isSmall) {
      const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, samples: 4 });
      this.composer = new EffectComposer(this.renderer, target);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.38, 0.45, 0.72);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }

    this.resize();
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    this.onPointer = (event) => {
      this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    if (!reducedMotion) {
      window.addEventListener('pointermove', this.onPointer, { passive: true });
    }
    this.onVisibility = () => this.sync();
    document.addEventListener('visibilitychange', this.onVisibility);

    this.loop = this.loop.bind(this);
    this.sync();
  }

  track(...items) {
    this.disposables.push(...items);
    return items[0];
  }

  buildOrb() {
    this.orbGroup = new THREE.Group();
    this.scene.add(this.orbGroup);

    this.orbUniforms = { uTime: { value: 0 }, uEnergy: { value: 0 }, uTint: { value: 0 }, uPulse: { value: 0 } };
    const orb = new THREE.Mesh(
      this.track(new THREE.SphereGeometry(1, this.isSmall ? 64 : 96, this.isSmall ? 64 : 96)),
      this.track(
        new THREE.ShaderMaterial({
          uniforms: this.orbUniforms,
          vertexShader: /* glsl */ `
            varying vec3 vPos; varying vec3 vNormal; varying vec3 vView;
            void main(){
              vPos = position;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vNormal = normalize(normalMatrix * normal);
              vView = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: /* glsl */ `
            uniform float uTime; uniform float uEnergy; uniform float uTint; uniform float uPulse;
            varying vec3 vPos; varying vec3 vNormal; varying vec3 vView;
            ${NOISE_GLSL}
            void main(){
              vec3 p = vPos * 1.45;
              float t = uTime * 0.11;
              vec3 q = vec3(fbm(p + vec3(0.0, t, 0.0)), fbm(p + vec3(5.2, 1.3 - t, 2.8)), fbm(p + vec3(1.7, 9.2, t)));
              float f = fbm(p + 2.4 * q + vec3(t * 0.7, -t * 0.4, t));
              vec3 cyan = mix(vec3(0.16, 0.86, 0.96), vec3(0.55, 0.36, 0.96), uTint);
              vec3 mid = mix(vec3(0.05, 0.42, 0.95), vec3(0.30, 0.16, 0.80), uTint);
              vec3 deep = mix(vec3(0.02, 0.14, 0.45), vec3(0.12, 0.05, 0.36), uTint);
              float n = smoothstep(-0.7, 0.7, f);
              vec3 col = mix(deep, mid, smoothstep(0.0, 0.5, n));
              col = mix(col, cyan, smoothstep(0.45, 0.95, n));
              // Bright energy filaments where the warped noise folds over itself.
              float filament = pow(max(0.0, 1.0 - abs(f) * 4.0), 6.0);
              float veins = pow(max(0.0, 1.0 - abs(q.x - q.y) * 5.0), 5.0);
              col += vec3(0.75, 1.0, 1.0) * (filament * 0.9 + veins * 0.35);
              float facing = max(dot(vNormal, vView), 0.0);
              float rim = pow(1.0 - facing, 2.2);
              col += cyan * rim * 1.6;
              col += cyan * pow(facing, 3.0) * 0.25;
              col *= (0.3 + uEnergy * 0.9) * (1.0 + uPulse * 0.45);
              gl_FragColor = vec4(col, 1.0);
            }`,
        }),
      ),
    );
    this.orb = orb;
    this.orbGroup.add(orb);

    // Soft atmosphere shell
    this.atmoUniforms = { uTint: { value: 0 }, uEnergy: { value: 0 } };
    const atmosphere = new THREE.Mesh(
      this.track(new THREE.SphereGeometry(1.22, 64, 64)),
      this.track(
        new THREE.ShaderMaterial({
          uniforms: this.atmoUniforms,
          transparent: true,
          depthWrite: false,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            varying vec3 vNormal; varying vec3 vView;
            void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vNormal = normalize(normalMatrix*normal); vView = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
          fragmentShader: /* glsl */ `
            uniform float uTint; uniform float uEnergy; varying vec3 vNormal; varying vec3 vView;
            void main(){
              float i = pow(max(0.0, 0.72 - dot(vNormal, vView)), 2.2);
              vec3 c = mix(vec3(0.18,0.75,1.0), vec3(0.55,0.36,0.96), uTint);
              gl_FragColor = vec4(c, 1.0) * i * 2.4 * uEnergy;
            }`,
        }),
      ),
    );
    this.orbGroup.add(atmosphere);

    this.glowTexture = this.track(makeGlowTexture());
    this.glow = new THREE.Sprite(
      this.track(
        new THREE.SpriteMaterial({ map: this.glowTexture, color: CYAN, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }),
      ),
    );
    this.glow.scale.setScalar(4.6);
    this.orbGroup.add(this.glow);
  }

  buildParticles() {
    const count = this.isSmall ? 1100 : 2400;
    const positions = new Float32Array(count * 3);
    const ringPositions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const ringTilt = new THREE.Matrix4().makeRotationZ(-24 * (Math.PI / 180)).multiply(new THREE.Matrix4().makeRotationX(1.25));
    const v = new THREE.Vector3();

    for (let i = 0; i < count; i += 1) {
      const radius = 3 + Math.pow(Math.random(), 0.6) * 13;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.7;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 3;

      const angle = Math.random() * Math.PI * 2;
      const r = 2.5 + (Math.random() - 0.5) * 0.16;
      v.set(Math.cos(angle) * r, Math.sin(angle) * r, (Math.random() - 0.5) * 0.08).applyMatrix4(ringTilt);
      ringPositions[i * 3] = v.x;
      ringPositions[i * 3 + 1] = v.y;
      ringPositions[i * 3 + 2] = v.z;
      seeds[i] = Math.random();
    }

    const geometry = this.track(new THREE.BufferGeometry());
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aRing', new THREE.BufferAttribute(ringPositions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    this.particleUniforms = {
      uTime: { value: 0 },
      uConverge: { value: 0 },
      uOpacity: { value: 1 },
      uPixel: { value: this.renderer.getPixelRatio() },
      uCenter: { value: new THREE.Vector3() },
      uRingScale: { value: 1 },
    };
    this.particles = new THREE.Points(
      geometry,
      this.track(
        new THREE.ShaderMaterial({
          uniforms: this.particleUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            uniform float uTime; uniform float uConverge; uniform float uPixel; uniform vec3 uCenter; uniform float uRingScale;
            attribute vec3 aRing; attribute float aSeed; varying float vAlpha; varying float vSeed;
            void main(){
              float a = uTime * (0.015 + aSeed * 0.02);
              mat2 rot = mat2(cos(a), -sin(a), sin(a), cos(a));
              vec3 p = position;
              p.xz = rot * p.xz;
              p.y += sin(uTime * 0.3 + aSeed * 12.0) * 0.15;
              float k = smoothstep(aSeed * 0.35, aSeed * 0.35 + 0.65, uConverge);
              vec3 ring = aRing * uRingScale + uCenter;
              p = mix(p, ring, k);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_Position = projectionMatrix * mv;
              gl_PointSize = (1.4 + aSeed * 2.2) * uPixel * (9.0 / -mv.z) * (1.0 + k * 0.6);
              vAlpha = (0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 1.3 + aSeed * 40.0))) * mix(1.0, 1.4, k);
              vSeed = aSeed;
            }`,
          fragmentShader: /* glsl */ `
            uniform float uOpacity; varying float vAlpha; varying float vSeed;
            void main(){
              float d = length(gl_PointCoord - 0.5);
              if (d > 0.5) discard;
              float soft = smoothstep(0.5, 0.0, d);
              vec3 c = mix(vec3(0.18,0.9,0.94), vec3(0.45,0.5,1.0), vSeed);
              gl_FragColor = vec4(c, soft * vAlpha * uOpacity);
            }`,
        }),
      ),
    );
    this.scene.add(this.particles);
  }

  buildCards() {
    this.cards = PEOPLE.map((person, index) => {
      const texture = this.track(makeCardTexture(person));
      const material = this.track(new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0 }));
      const mesh = new THREE.Mesh(this.track(new THREE.PlaneGeometry(1.6, 1)), material);
      mesh.userData = { index, seed: Math.random() * 10 };
      this.scene.add(mesh);
      return mesh;
    });

    // Connection lines and the pulses that travel along them.
    this.lineMaterial = this.track(
      new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    this.lines = this.cards.map(() => {
      const geometry = this.track(new THREE.BufferGeometry());
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      const line = new THREE.Line(geometry, this.lineMaterial);
      line.frustumCulled = false;
      this.scene.add(line);
      return line;
    });

    this.pulseMaterial = this.track(
      new THREE.SpriteMaterial({ map: this.glowTexture, color: CYAN, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }),
    );
    this.pulses = this.cards.map(() => {
      const sprite = new THREE.Sprite(this.pulseMaterial);
      sprite.scale.setScalar(0.32);
      this.scene.add(sprite);
      return sprite;
    });
  }

  buildWaveform() {
    this.waveLines = [];
    this.wavePoints = this.isSmall ? 180 : 320;
    const colors = [CYAN, ELECTRIC, VIOLET];
    for (let i = 0; i < 7; i += 1) {
      const geometry = this.track(new THREE.BufferGeometry());
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.wavePoints * 3), 3));
      const material = this.track(
        new THREE.LineBasicMaterial({
          color: colors[i % 3].clone().lerp(CYAN, i === 3 ? 0.8 : 0),
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const line = new THREE.Line(geometry, material);
      line.frustumCulled = false;
      line.userData = { phase: i * 0.7, gain: 1 - Math.abs(i - 3) * 0.22, z: (i - 3) * 0.12 };
      this.scene.add(line);
      this.waveLines.push(line);
    }
  }

  buildShield() {
    this.shieldUniforms = { uTime: { value: 0 }, uReveal: { value: 0 } };
    this.shield = new THREE.Mesh(
      this.track(new THREE.IcosahedronGeometry(1.5, 3)),
      this.track(
        new THREE.ShaderMaterial({
          uniforms: this.shieldUniforms,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            varying vec3 vNormal; varying vec3 vView; varying vec3 vPos;
            void main(){ vPos = position; vec4 mv = modelViewMatrix*vec4(position,1.0); vNormal = normalize(normalMatrix*normal); vView = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
          fragmentShader: /* glsl */ `
            uniform float uTime; uniform float uReveal; varying vec3 vNormal; varying vec3 vView; varying vec3 vPos;
            void main(){
              float h = (vPos.y / 1.5) * 0.5 + 0.5;
              float front = uReveal * 1.25 - 0.1;
              if (h > front) discard;
              float edge = smoothstep(front - 0.06, front, h);
              float rim = pow(1.0 - abs(dot(vNormal, vView)), 1.6);
              float scan = smoothstep(0.0, 0.02, abs(fract(h * 3.0 - uTime * 0.25) - 0.5) - 0.47);
              vec3 c = mix(vec3(0.31,0.42,1.0), vec3(0.55,0.36,0.96), h);
              float a = rim * 0.9 + edge * 1.6 + scan * 0.25;
              gl_FragColor = vec4(c * a, a) * uReveal;
            }`,
        }),
      ),
    );
    // Faceted wireframe gives the shield its hexagonal "armour" look.
    this.shieldWire = new THREE.LineSegments(
      this.track(new THREE.WireframeGeometry(this.track(new THREE.IcosahedronGeometry(1.52, 2)))),
      this.track(new THREE.LineBasicMaterial({ color: ELECTRIC, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })),
    );
    this.orbGroup.add(this.shield, this.shieldWire);
  }

  buildRing() {
    this.ring = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(2.5, 0.018, 12, 220)),
      this.track(new THREE.MeshBasicMaterial({ color: '#BFF8FF', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })),
    );
    this.ring.rotation.set(1.25, 0, -24 * (Math.PI / 180), 'ZXY');
    this.orbGroup.add(this.ring);
  }

  resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.aspect = width / height;
    this.renderer.setSize(width, height, false);
    if (this.composer) {
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(width, height);
    }
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    // Narrow screens pull horizontal layouts in instead of shrinking everything.
    this.spreadX = THREE.MathUtils.clamp(this.aspect / 1.75, 0.36, 1);
    this.cardScale = THREE.MathUtils.clamp(this.aspect / 1.4, 0.62, 1);
    if (!this.active || this.reducedMotion) {
      this.render(this.reducedMotion ? 6 : this.clock.getElapsedTime());
    }
  }

  setActive(active) {
    this.active = active;
    this.sync();
  }

  sync() {
    if (this.reducedMotion) {
      // Reduced motion: one still frame, redrawn only when something changes.
      this.render(6);
      return;
    }
    const shouldRun = this.active && !document.hidden;
    if (shouldRun && !this.frame) {
      this.clock.getDelta();
      this.frame = requestAnimationFrame(this.loop);
    } else if (!shouldRun && this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }

  loop() {
    this.frame = requestAnimationFrame(this.loop);
    this.render(this.reducedMotion ? 6 : this.clock.getElapsedTime());
  }

  render(time) {
    const s = this.state;
    const p = this.pointer;
    p.sx += (p.x - p.sx) * 0.05;
    p.sy += (p.y - p.sy) * 0.05;

    // Camera: scroll-driven dolly plus a gentle pointer parallax.
    this.camera.position.set(p.sx * 0.55, s.camY - p.sy * 0.35, s.camZ);
    this.camera.lookAt(p.sx * 0.15, s.lookY, 0);

    // Orb
    const speech = this.speechEnvelope(time);
    this.orbGroup.position.set(s.orbX * this.spreadX, s.orbY, 0);
    this.orbGroup.scale.setScalar(s.orbScale * (1 + Math.sin(time * 0.8) * 0.008));
    this.orb.rotation.y = time * 0.06;
    this.orbUniforms.uTime.value = time;
    this.orbUniforms.uEnergy.value = s.energy;
    this.orbUniforms.uTint.value = s.tint;
    this.orbUniforms.uPulse.value = s.wave * speech;
    this.atmoUniforms.uTint.value = s.tint;
    this.atmoUniforms.uEnergy.value = s.energy;
    this.glow.material.opacity = (this.composer ? 0.12 : 0.22) * s.energy * (1 + s.wave * speech * 0.8);
    this.glow.material.color.copy(CYAN).lerp(VIOLET, s.tint);

    // Particles
    this.particleUniforms.uTime.value = time;
    this.particleUniforms.uConverge.value = s.converge;
    this.particleUniforms.uOpacity.value = s.particles;
    this.particleUniforms.uCenter.value.copy(this.orbGroup.position);
    this.particleUniforms.uRingScale.value = this.orbGroup.scale.x;

    // Cards, connection lines, pulses
    const orbPos = this.orbGroup.position;
    const spread = easeInOut(Math.min(1, Math.max(0, s.spread)));
    this.cards.forEach((card, index) => {
      const hero = HERO_SLOTS[index];
      const orbit = ORBIT_SLOTS[index];
      const seed = card.userData.seed;
      const floatY = Math.sin(time * 0.6 + seed) * 0.12;
      let x = lerp(hero[0], orbit[0] + orbPos.x, spread) * this.spreadX;
      let y = lerp(hero[1], orbit[1] + orbPos.y, spread) + floatY;
      let z = lerp(hero[2], orbit[2], spread);
      const pull = easeInOut(Math.min(1, Math.max(0, s.cardsIn)));
      x = lerp(x, orbPos.x, pull);
      y = lerp(y, orbPos.y, pull);
      z = lerp(z, 0, pull);
      card.position.set(x, y, z);
      card.lookAt(this.camera.position);
      card.rotateZ(Math.sin(time * 0.4 + seed) * 0.03);
      card.scale.setScalar(this.cardScale * (1 - pull * 0.92) * (index > 3 ? lerp(0.85, 1, spread) : 1));
      card.material.opacity = s.cards * (index > 3 ? lerp(0.55, 1, spread) : 1);
      card.visible = card.material.opacity > 0.005;

      const line = this.lines[index];
      const attr = line.geometry.attributes.position;
      const draw = Math.min(1, Math.max(0, s.lines * 1.3 - index * 0.05));
      attr.setXYZ(0, x, y, z);
      attr.setXYZ(1, lerp(x, orbPos.x, draw), lerp(y, orbPos.y, draw), lerp(z, 0, draw));
      attr.needsUpdate = true;
      line.visible = draw > 0.01 && s.cards > 0.05;

      const travel = (time * 0.45 + index * 0.17) % 1;
      this.pulses[index].position.set(lerp(x, orbPos.x, travel), lerp(y, orbPos.y, travel), lerp(z, 0, travel));
      this.pulses[index].visible = line.visible;
    });
    this.lineMaterial.opacity = Math.min(1, s.lines) * 0.55 * s.cards;
    this.pulseMaterial.opacity = Math.max(0, s.lines - 0.6) * 2.2 * s.cards;

    // Waveform: layered speech-like bursts sweeping through the orb.
    const waveVisible = s.wave > 0.005;
    const half = 7.5 * this.spreadX;
    this.waveLines.forEach((line) => {
      line.visible = waveVisible;
      if (!waveVisible) {
        return;
      }
      const { phase, gain, z } = line.userData;
      const attr = line.geometry.attributes.position;
      for (let i = 0; i < this.wavePoints; i += 1) {
        const u = i / (this.wavePoints - 1);
        const x = (u * 2 - 1) * half;
        const taper = Math.pow(Math.sin(Math.PI * u), 1.6);
        const env = this.burst(u, time);
        const carrier =
          Math.sin(u * 46 + time * 5.2 + phase) * 0.6 + Math.sin(u * 91 - time * 7.4 + phase * 2) * 0.3 + Math.sin(u * 17 + time * 2.1) * 0.4;
        attr.setXYZ(i, x, orbPos.y + carrier * env * taper * gain * 1.35 * s.wave, z);
      }
      attr.needsUpdate = true;
      line.material.opacity = s.wave * (0.35 + gain * 0.55);
    });

    // Shield
    this.shield.visible = s.shield > 0.005;
    this.shieldUniforms.uTime.value = time;
    this.shieldUniforms.uReveal.value = s.shield;
    this.shieldWire.material.opacity = Math.max(0, s.shield - 0.4) * 0.35;
    this.shieldWire.visible = this.shield.visible;
    this.shieldWire.rotation.y = time * 0.08;
    this.shield.rotation.y = -time * 0.05;

    // Logo ring
    this.ring.material.opacity = s.ring * 0.85;
    this.ring.visible = s.ring > 0.005;

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  burst(u, time) {
    // Three moving "syllable" bursts give the waveform a speech rhythm.
    let total = 0.08;
    for (let k = 0; k < 3; k += 1) {
      const center = (Math.sin(time * (0.35 + k * 0.17) + k * 2.1) * 0.5 + 0.5) * 0.8 + 0.1;
      const width = 0.012 + 0.01 * (Math.sin(time * 1.3 + k) * 0.5 + 0.5);
      total += Math.exp(-Math.pow(u - center, 2) / width) * (0.6 + 0.4 * Math.sin(time * 3 + k * 4));
    }
    return Math.min(total, 1.2);
  }

  speechEnvelope(time) {
    return Math.max(0, Math.sin(time * 3.1) * 0.5 + Math.sin(time * 5.3) * 0.3 + 0.2);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.disposables.forEach((item) => item.dispose?.());
    this.composer?.dispose();
    this.bloom?.dispose();
    this.renderer.dispose();
  }
}
