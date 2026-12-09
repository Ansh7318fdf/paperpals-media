import * as THREE from 'three';
import { blockMat, box } from './city.js';
import { rng } from './textures.js';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { c, g, fn }; return t; }
const INK = '#111214';

// ---------- the street (road along x, sidewalks at |z| 5..9, building fronts at |z| 9+) ----------
export function streetStage(makeStage, opts = {}) {
  const scene = makeStage({ shadowSize: opts.shadowSize ?? 9, sunDir: opts.sunDir ?? [-6, 4.2, 5], sun: 3.0 });
  scene.userData.key.color.set(0xffe2b8);                     // warm golden-hour sun
  scene.fog = new THREE.Fog(0xd6e6f5, 40, 160);
  const asphalt = canvasTex(512, 512, (g) => { g.fillStyle = '#4a4d54'; g.fillRect(0, 0, 512, 512); const R = rng(4); for (let i = 0; i < 6000; i++) { const v = 60 + R() * 40; g.fillStyle = `rgba(${v},${v},${v + 6},.5)`; g.fillRect(R() * 512, R() * 512, 2, 2); } });
  asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(20, 4);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 10), new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.95 }));
  road.rotation.x = -Math.PI / 2; road.receiveShadow = true; scene.add(road);
  const paint = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.8 });
  for (let i = -4; i <= 4; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 4.2), paint); s.rotation.x = -Math.PI / 2; s.position.set(i * 1.0, 0.005, 0); s.receiveShadow = true; scene.add(s); } // crosswalk (across z)
  for (const z of [-0.12, 0.12]) { const y = new THREE.Mesh(new THREE.PlaneGeometry(200, 0.12), new THREE.MeshStandardMaterial({ color: 0xf2c230 })); y.rotation.x = -Math.PI / 2; y.position.set(0, 0.004, z); scene.add(y); }
  const swM = new THREE.MeshStandardMaterial({ color: 0xc9c4bb, roughness: 0.9 });
  for (const s of [1, -1]) { const sw = box(200, 0.16, 4, swM, 0, 0, s * 7); sw.receiveShadow = true; scene.add(sw); }
  // building fronts
  const R = rng(opts.seed ?? 3);
  const tints = [0xd2785a, 0x2fb39a, 0xf0e2c8, 0xc8574a, 0x3a8fc0, 0xe9c46a];
  for (const s of [1, -1]) {
    let x = -60;
    while (x < 60) {
      const w = 7 + R() * 7, h = 9 + R() * 16;
      const b = box(w, h, 10, blockMat(w, h, tints[Math.floor(R() * tints.length)]), x + w / 2, 0, s * 14); scene.add(b);
      // cornice + awning
      scene.add(box(w + 0.3, 0.5, 10.6, new THREE.MeshStandardMaterial({ color: 0xece6da }), x + w / 2, h, s * 14));
      if (R() > 0.4) { const aw = box(w * 0.7, 0.15, 1.4, new THREE.MeshStandardMaterial({ color: [0xd23b3b, 0x2c6e49, 0xf2f2f2][Math.floor(R() * 3)] }), x + w / 2, 3.2, s * 8.4); aw.rotation.x = -s * 0.25; scene.add(aw); }
      x += w + 0.2;
    }
  }
  // far skyline
  for (let i = 0; i < 18; i++) { const w = 10 + R() * 14, h = 40 + R() * 90; scene.add(box(w, h, w, blockMat(w, h, 0xcfd6de), -90 + i * 11, 0, -45 - R() * 30)); }
  shadow(scene);
  return scene;
}

// ---------- pedestrian signal: state 'hand' | 'walk' ----------
export function pedSignal() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x2f3338, metalness: 0.5, roughness: 0.5 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.6, 16), metal); pole.position.y = 1.8; g.add(pole);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.3), new THREE.MeshStandardMaterial({ color: 0xf0c419, roughness: 0.6 })); housing.position.set(0, 3.0, 0.2); g.add(housing);
  let state = 'hand';
  const tex = canvasTex(256, 256, () => {});
  const drawSig = () => { const { g: c } = tex.userData; c.fillStyle = '#0d0d0f'; c.fillRect(0, 0, 256, 256);
    if (state === 'hand') { c.fillStyle = '#ff5a1f'; c.beginPath(); c.roundRect(78, 70, 100, 130, 30); c.fill(); for (let k = 0; k < 4; k++) { c.beginPath(); c.roundRect(82 + k * 24, 26, 18, 70, 9); c.fill(); } c.beginPath(); c.roundRect(40, 110, 50, 22, 11); c.fill(); }
    else { c.strokeStyle = '#f4f8ff'; c.fillStyle = '#f4f8ff'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.arc(140, 50, 24, 0, 7); c.fill(); c.beginPath(); c.moveTo(132, 90); c.lineTo(122, 160); c.lineTo(160, 230); c.moveTo(122, 160); c.lineTo(84, 226); c.moveTo(132, 100); c.lineTo(176, 140); c.moveTo(132, 100); c.lineTo(92, 136); c.stroke(); }
    tex.needsUpdate = true; };
  drawSig();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(0, 3.0, 0.352); g.add(face);
  const glow = new THREE.PointLight(0xff6a2a, 0.6, 2.5); glow.position.set(0, 3, 0.7); g.add(glow);
  // push-button box on the pole
  const btn = pushButton(); btn.position.set(0, 1.15, 0.12); g.add(btn);
  g.userData = { button: btn, set(s) { if (s !== state) { state = s; drawSig(); glow.color.set(s === 'hand' ? 0xff6a2a : 0xe8f2ff); } } };
  return shadow(g);
}
// ---------- the push button (optional face for the ending) ----------
export function pushButton() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.08), new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.55 })); g.add(plate);
  const label = canvasTex(256, 384, (c) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, 256, 384); c.fillStyle = INK; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('PUSH', 128, 60); c.fillText('BUTTON', 128, 100); c.font = 'bold 24px sans-serif'; c.fillText('FOR WALK', 128, 330); c.fillText('SIGNAL', 128, 360); });
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.3), new THREE.MeshStandardMaterial({ map: label, roughness: 0.6 })); lm.position.z = 0.041; g.add(lm);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.035, 32), new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 0.9, roughness: 0.25 })); cap.rotation.x = Math.PI / 2; cap.position.set(0, 0.0, 0.055); g.add(cap);
  const faceTex = canvasTex(256, 256, () => {});
  const fm = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32), new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, toneMapped: false })); fm.position.set(0, 0, 0.0735); fm.visible = false; g.add(fm);
  g.userData = { cap, press(k) { cap.position.z = 0.055 - 0.015 * k; fm.position.z = cap.position.z + 0.0185; },
    face(mood) { fm.visible = !!mood; if (!mood) return; const c = faceTex.userData.g; c.clearRect(0, 0, 256, 256); c.fillStyle = INK; c.beginPath(); c.arc(90, 110, 16, 0, 7); c.arc(166, 110, 16, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); if (mood === 'smirk') { c.moveTo(80, 170); c.quadraticCurveTo(140, 200, 180, 150); } else { c.arc(128, 150, 40, 0.2, Math.PI - 0.2); } c.stroke(); c.beginPath(); c.moveTo(60, 70); c.lineTo(110, 82); c.moveTo(196, 70); c.lineTo(146, 82); c.stroke(); faceTex.needsUpdate = true; } };
  return shadow(g);
}
// ---------- traffic-control room ----------
export function controlRoom(makeStage) {
  const scene = makeStage({ shadowSize: 5, sunDir: [-3, 4, 4], sun: 2.2 });
  scene.userData.key.color.set(0xffe0b0);
  const wall = new THREE.MeshStandardMaterial({ color: 0x2c6e6a, roughness: 0.9 });
  scene.add(box(12, 4, 0.2, wall, 0, 0, -3)); scene.add(box(0.2, 4, 8, wall, -5, 0, 0));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: 0x4b3b4f, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const desk = box(4, 0.08, 1.0, new THREE.MeshStandardMaterial({ color: 0x6b4a32 }), 0, 0.85, -2.2); scene.add(desk);
  scene.add(box(4, 0.85, 0.1, new THREE.MeshStandardMaterial({ color: 0x4e3626 }), 0, 0, -1.75));
  // big wall screen (canvas, redrawn by the shot)
  const scr = canvasTex(1024, 640, () => {});
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.25), new THREE.MeshBasicMaterial({ map: scr, toneMapped: false })); screen.position.set(0, 2.35, -2.88); scene.add(screen);
  scene.add(box(3.8, 2.45, 0.08, new THREE.MeshStandardMaterial({ color: 0x15171b }), 0, 1.12, -2.95));
  const glow = new THREE.PointLight(0x7fe0ff, 1.2, 6); glow.position.set(0, 2.3, -1.6); scene.add(glow);
  // cable box with unplugged cables
  const cab = box(1.0, 1.4, 0.5, new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.6, roughness: 0.4 }), -3.6, 0, -2.6); scene.add(cab);
  const lab = canvasTex(256, 128, (c) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, 256, 128); c.fillStyle = INK; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillText('WALK', 128, 56); c.fillText('BUTTONS', 128, 104); });
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshStandardMaterial({ map: lab })); lm.position.set(-3.6, 1.15, -2.34); scene.add(lm);
  const cableM = new THREE.MeshStandardMaterial({ color: 0x1b1b1f, roughness: 0.5 });
  for (let i = 0; i < 6; i++) {
    const pts = [new THREE.Vector3(-3.85 + i * 0.1, 0.55, -2.33), new THREE.Vector3(-3.8 + i * 0.12, 0.25, -2.0), new THREE.Vector3(-3.5 + i * 0.15, 0.02, -1.6 + i * 0.05)];
    const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.018, 8), cableM); scene.add(c);
    const plug = box(0.06, 0.04, 0.09, new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.8, roughness: 0.3 }), pts[2].x, 0.0, pts[2].z + 0.03); scene.add(plug);
  }
  for (let i = 0; i < 6; i++) { const s = box(0.05, 0.05, 0.02, new THREE.MeshStandardMaterial({ color: 0x0b0b0d }), -3.85 + i * 0.1, 0.5, -2.34); scene.add(s); }
  // door + window light
  scene.add(box(1.1, 2.2, 0.06, new THREE.MeshStandardMaterial({ color: 0xa07040 }), 3.5, 0, -2.88));
  shadow(scene);
  scene.userData.screen = scr;
  return scene;
}
// draw a frame of the control screen
export function drawScreen(tex, mode, t) {
  const c = tex.userData.g, W = 1024, H = 640;
  c.fillStyle = '#081420'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(80,200,255,.15)'; c.lineWidth = 2; for (let x = 0; x < W; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.textAlign = 'center';
  if (mode === 'timer') {
    c.fillStyle = '#7fe0ff'; c.font = 'bold 64px sans-serif'; c.fillText('ALL SIGNALS: TIMER MODE', W / 2, 90);
    for (let i = 0; i < 12; i++) {
      const x = 120 + (i % 4) * 260, y = 200 + Math.floor(i / 4) * 150, left = Math.ceil(((60 - (t * 1 + i * 7)) % 60 + 60) % 60);
      c.fillStyle = left < 15 ? '#39e27a' : '#ff5a1f'; c.beginPath(); c.arc(x - 60, y, 26, 0, 7); c.fill();
      c.fillStyle = '#ffffff'; c.font = 'bold 54px monospace'; c.fillText(`0:${String(left).padStart(2, '0')}`, x + 40, y + 18);
    }
  } else if (mode === 'count') {
    const k = Math.min(1, t / 1.6), n = Math.round(2500 * (1 - Math.pow(1 - k, 3)));
    c.fillStyle = '#7fe0ff'; c.font = 'bold 46px sans-serif'; c.fillText('NYC · 2004', W / 2, 100);
    c.fillStyle = '#ff5a1f'; c.font = 'bold 150px sans-serif'; c.fillText(n.toLocaleString('en-US') + '+', W / 2, 270);
    c.fillStyle = '#ffffff'; c.font = 'bold 54px sans-serif'; c.fillText('of 3,250 buttons', W / 2, 360);
    c.fillStyle = '#ffd83a'; c.font = 'bold 60px sans-serif'; c.fillText('DID BASICALLY', W / 2, 470); c.fillText('NOTHING', W / 2, 545);
  }
  tex.needsUpdate = true;
}
