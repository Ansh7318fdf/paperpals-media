// Export every (non-background) character's head box in screen pixels (1280x720), every 3 frames, for the post overlay layout.
//   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/tools/heads.ts out.json
import * as fs from 'fs';
import * as THREE from 'three';
import {camAt, applyCam, ASPECT} from '../camera/camera';
import {TOTAL} from '../core/clock';
import {stage} from '../core/staging';
import {LOOKS} from '../chars/charparts';
const cam = new THREE.PerspectiveCamera(40, ASPECT, 0.05, 200), out: Record<number, number[][]> = {};
const Wp = 1280, Hp = 720;
for (let f = 0; f < TOTAL; f += 3) {
  applyCam(cam, camAt(f / 30)); const st = stage(f), boxes: number[][] = [];
  for (const p of st.people) { if (p.bg) continue; const L = (LOOKS as any)[p.who] ?? {}, S = L.scale ?? 1, hk = L.headK ?? 1, cy = (0.395 + 0.49 + 0.205 * hk) * S + p.p[1];
    const pts = [[-0.34, cy - 0.3], [0.34, cy - 0.3], [-0.34, cy + 0.38], [0.34, cy + 0.38]].map(([dx, y]) => new THREE.Vector3(p.p[0] + dx * S, y, p.p[2]).project(cam));
    if (pts.some((v) => v.z > 1)) continue;
    const xs = pts.map((v) => (v.x + 1) / 2 * Wp), ys = pts.map((v) => (1 - v.y) / 2 * Hp);
    const b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map((v) => Math.round(v));
    if (b[2] < 0 || b[0] > Wp || b[3] < 0 || b[1] > Hp) continue; boxes.push(b); }
  out[f] = boxes;
}
fs.writeFileSync(process.argv[2], JSON.stringify(out)); console.log('frames', Object.keys(out).length);
