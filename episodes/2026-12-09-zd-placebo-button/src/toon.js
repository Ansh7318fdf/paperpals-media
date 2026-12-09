import * as THREE from 'three';
// Flat-outlined cartoon characters drawn on a canvas every frame and placed in the 3D world as a lit card
// (receives sun and shadows, casts a matching shadow). Pose is a plain object so update(t) stays deterministic.
const W = 512, H = 1024, INK = '#111214';
export function makeToon(look = {}) {
  const L = { shirt: '#3b6fd8', pants: '#2b2f3a', skin: '#ffffff', hair: null, hat: null, tie: null, glasses: false, bag: false, height: 1.75, skirt: false, ...look };
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
  const h = L.height, w = h / 2;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.y = h / 2; mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  const root = new THREE.Group(); root.add(mesh);
  const line = (x1, y1, x2, y2, wd = 12, c = INK) => { g.strokeStyle = c; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const disc = (x, y, r, fill, ol = 9) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); } };
  const limb = (x, y, ang, len, bend = 0) => { // two-segment stick limb, returns end point
    const a1 = ang, a2 = ang + bend;
    const xm = x + Math.sin(a1) * len / 2, ym = y + Math.cos(a1) * len / 2;
    const xe = xm + Math.sin(a2) * len / 2, ye = ym + Math.cos(a2) * len / 2;
    g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(xm, ym); g.lineTo(xe, ye); g.stroke();
    return [xe, ye];
  };
  function draw(p = {}) {
    const P = { armL: 0.25, armR: -0.25, bendL: 0, bendR: 0, legL: 0.12, legR: -0.12, kneeL: 0, kneeR: 0, mouth: 'flat', brows: 0, eyes: 'dot', look: 0, sweat: false, tilt: 0, bob: 0, holdR: null, ...p };
    g.clearRect(0, 0, W, H);
    g.save(); g.translate(256, 0); g.translate(0, P.bob * 20);
    const hipY = 690, shY = 430, headY = 250, headR = 150;
    // legs
    const legLen = 300;
    for (const [a, k] of [[P.legL, P.kneeL], [P.legR, P.kneeR]]) {
      const [x, y] = limb(a > 0 ? -28 : 28, hipY, a, legLen, k);
      g.save(); g.translate(x, y); g.beginPath(); g.ellipse(Math.sign(a || 1) * 4 + 10, -6, 30, 16, 0, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); g.restore();
    }
    // body
    g.save(); g.rotate(P.tilt);
    if (L.skirt) { g.beginPath(); g.moveTo(-70, shY + 10); g.lineTo(70, shY + 10); g.lineTo(105, hipY + 60); g.lineTo(-105, hipY + 60); g.closePath(); }
    else { g.beginPath(); g.moveTo(-72, shY); g.quadraticCurveTo(0, shY - 22, 72, shY); g.lineTo(80, hipY + 20); g.quadraticCurveTo(0, hipY + 34, -80, hipY + 20); g.closePath(); }
    g.fillStyle = L.shirt; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    if (!L.skirt) { g.beginPath(); g.moveTo(-80, hipY - 10); g.lineTo(80, hipY - 10); g.lineTo(80, hipY + 20); g.quadraticCurveTo(0, hipY + 34, -80, hipY + 20); g.closePath(); g.fillStyle = L.pants; g.fill(); g.stroke(); }
    if (L.tie) { g.beginPath(); g.moveTo(0, shY - 8); g.lineTo(14, shY + 40); g.lineTo(0, shY + 150); g.lineTo(-14, shY + 40); g.closePath(); g.fillStyle = L.tie; g.fill(); g.lineWidth = 6; g.stroke(); }
    if (L.vest) { g.fillStyle = L.vest; g.fillRect(-70, shY + 20, 140, 210); g.fillStyle = '#d9d9d9'; g.fillRect(-70, shY + 120, 140, 18); g.fillRect(-70, shY + 170, 140, 18); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(-70, shY + 20, 140, 210); }
    // arms
    const hands = [];
    for (const [s, a, b] of [[-1, P.armL, P.bendL], [1, P.armR, P.bendR]]) {
      const e = limb(s * 66, shY + 18, a, 290, b); hands.push(e);
      disc(e[0], e[1], 16, INK, 0);
    }
    if (P.holdR === 'bag') { const [x, y] = hands[1]; g.save(); g.translate(x, y); g.rotate(P.bagRot || 0); g.fillStyle = '#6b3f1f'; g.fillRect(-58, 6, 116, 80); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(-58, 6, 116, 80); line(-20, 6, -20, -12, 8); line(20, 6, 20, -12, 8); line(-20, -12, 20, -12, 8); g.restore(); }
    // head
    g.translate(0, 0); g.rotate(P.headTilt || 0);
    disc(0, headY, headR, L.skin, 11);
    if (L.hair === 'bun') { disc(-10, headY - headR + 10, 64, '#b9b9c2', 9); disc(0, headY - headR + 40, 120, '#b9b9c2', 0); g.beginPath(); g.arc(0, headY, headR, Math.PI * 1.08, Math.PI * 1.92); g.lineWidth = 46; g.strokeStyle = '#b9b9c2'; g.stroke(); g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.arc(0, headY, headR + 4, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
    if (L.hair === 'short') { g.beginPath(); g.arc(0, headY, headR, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(90, headY - 80); g.quadraticCurveTo(0, headY - 120, -110, headY - 60); g.closePath(); g.fillStyle = L.hairColor || '#3a2a20'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); }
    if (L.hat === 'hard') { g.beginPath(); g.ellipse(0, headY - 92, 168, 30, 0, 0, Math.PI * 2); g.fillStyle = '#f5a623'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, headY - 96, 120, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); line(0, headY - 214, 0, headY - 100, 8); }
    // face
    const lx = P.look * 30, ey = headY - 10;
    for (const s of [-1, 1]) {
      const ex = s * 48 + lx;
      if (P.eyes === 'dot') disc(ex, ey, 11, INK, 0);
      else if (P.eyes === 'wide') { disc(ex, ey, 28, '#fff', 7); disc(ex, ey, 10, INK, 0); }
      else if (P.eyes === 'closed') line(ex - 16, ey, ex + 16, ey, 8);
      else if (P.eyes === 'happy') { g.beginPath(); g.arc(ex, ey + 8, 16, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
      if (P.brows) { const by = ey - 42; line(ex - 26, by - s * 14 * P.brows * -1 - 6, ex + 26, by + s * 14 * P.brows * -1 - 6, 9); }
    }
    if (L.glasses) { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 48 + lx, ey, 32, 0, Math.PI * 2); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); } line(-16 + lx, ey, 16 + lx, ey, 6); }
    const my = headY + 62;
    if (P.mouth === 'flat') line(-26 + lx, my, 26 + lx, my, 8);
    else if (P.mouth === 'smile') { g.beginPath(); g.arc(lx, my - 26, 36, Math.PI * 0.2, Math.PI * 0.8); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
    else if (P.mouth === 'open') { g.beginPath(); g.ellipse(lx, my + 4, 24, 30, 0, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); }
    else if (P.mouth === 'grit') { g.fillStyle = '#fff'; g.fillRect(lx - 40, my - 14, 80, 30); g.lineWidth = 7; g.strokeStyle = INK; g.strokeRect(lx - 40, my - 14, 80, 30); line(lx - 40, my + 1, lx + 40, my + 1, 5); }
    else if (P.mouth === 'frown') { g.beginPath(); g.arc(lx, my + 26, 30, Math.PI * 1.2, Math.PI * 1.8); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
    else if (P.mouth === 'o') disc(lx, my + 4, 13, INK, 0);
    if (P.sweat) { g.beginPath(); g.moveTo(118, headY - 70); g.quadraticCurveTo(140, headY - 30, 118, headY - 20); g.quadraticCurveTo(96, headY - 30, 118, headY - 70); g.fillStyle = '#7fd3ff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
    g.restore(); g.restore();
    tex.needsUpdate = true;
  }
  draw();
  return { root, mesh, draw, face(camera) { const p = new THREE.Vector3(); root.getWorldPosition(p); mesh.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z) - root.rotation.y; } };
}
// walking pose helper (phase in cycles)
export function walk(ph, amp = 1) {
  const s = Math.sin(ph * Math.PI * 2);
  return { legL: 0.35 * s * amp, legR: -0.35 * s * amp, kneeL: -0.2 * Math.max(0, -s) * amp, kneeR: -0.2 * Math.max(0, s) * amp, armL: 0.15 - 0.3 * s * amp, armR: -0.15 + 0.3 * s * amp, bob: Math.abs(Math.cos(ph * Math.PI * 2)) * 0.4 * amp };
}
