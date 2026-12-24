// SHOTS - "Winter body myths": one entry per [marker] in the script. Pure data, read by stage.ts (cast + acting) and takes.ts (camera).
// loc: town | wild | lab ; acts are cycled every ~1.6 s (staggered per person) so nobody freezes; walk moves a person across the shot.
import {TOWN, WILD, SUBJ, TECH, CH, PORT, type V3} from './winter_data';
export type Act = [string, string];
export type Cast = {who: string; p: V3; acts: Act[]; walk?: V3; gaze?: 'cam' | string; bg?: boolean};
export type Cam = {sub: string[]; size: 'CU' | 'MCU' | 'MS' | 'FS' | 'WS'; az: number; el?: number; push?: number; two?: boolean; sub2?: string[]; size2?: 'CU' | 'MCU' | 'MS' | 'FS' | 'WS'};
export type Shot = {name: string; loc: 'town' | 'wild' | 'lab'; cast: Cast[]; cam: Cam; sepia?: boolean; fire?: boolean};
const t = (dx: number, dz = 0): V3 => [TOWN.x + dx, 0, TOWN.z + dz];
const w = (dx: number, dz = 0): V3 => [WILD.x + dx, 0, WILD.z + dz];
const l = (dx: number, dz = 0): V3 => [TECH[0] + dx, 0, TECH[2] + dz];
const IN: V3 = SUBJ;
// recurring people
const YOU = (acts: Act[], p = t(0.3, 0.1), o: Partial<Cast> = {}): Cast => ({who: 'youngman', p, acts, ...o});
const MOM = (acts: Act[], p = t(-0.75, 0), o: Partial<Cast> = {}): Cast => ({who: 'woman', p, acts, gaze: 'youngman', ...o});
const DOC = (acts: Act[], p = l(0, 0), o: Partial<Cast> = {}): Cast => ({who: 'goldman', p, acts, ...o});
const DOC2 = (acts: Act[], p = l(-0.85, 0.4), o: Partial<Cast> = {}): Cast => ({who: 'magee', p, acts, ...o});
const TRAV = (acts: Act[], p = w(-0.25, 0.35), o: Partial<Cast> = {}): Cast => ({who: 'rancher', p, acts, ...o});
const KID = (acts: Act[], p = t(-0.15, 0.5), o: Partial<Cast> = {}): Cast => ({who: 'kid', p, acts, ...o});
const ANNA = (acts: Act[], p: V3, o: Partial<Cast> = {}): Cast => ({who: 'youngwoman', p, acts, ...o});
const SOLDIER = (acts: Act[], p: V3 = IN, o: Partial<Cast> = {}): Cast => ({who: 'man', p, acts, ...o});
const VOL = (acts: Act[]): Cast => ({who: 'youngman', p: IN, acts});
export {PORT, CH};

export const SHOTS: Shot[] = [
  // ---------------- cold open ----------------
  {name: 'c01', loc: 'town', cast: [MOM([['point', 'angry'], ['cross', 'angry'], ['point', 'worried']]), YOU([['shrug', 'tired'], ['lookSide', 'neutral'], ['shrug', 'surprised']], t(0.3, 0.1), {gaze: 'woman'}), TRAV([['present', 'happy'], ['wink', 'wink'], ['present', 'grin']], t(1.35, 0.1), {gaze: 'youngman'})],
    cam: {sub: ['woman', 'youngman', 'rancher'], size: 'MS', az: 12, el: 5, push: 1.06}},
  {name: 'c02', loc: 'town', cast: [YOU([['think', 'neutral'], ['lookSide', 'neutral']]), {who: 'grandma', p: t(-1.4, 0.3), acts: [['point', 'worried'], ['talk', 'worried']], gaze: 'youngman'}, {who: 'shopper2', p: t(1.3, 0.2), acts: [['talk', 'smirk'], ['present', 'happy']], gaze: 'youngman'}],
    cam: {sub: ['grandma', 'youngman', 'shopper2'], size: 'FS', az: -10, el: 6, push: 1.05}},
  {name: 'c03', loc: 'town', cast: [YOU([['shrug', 'surprised'], ['point', 'smirk']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: 8, push: 1.06}},
  {name: 'c04', loc: 'town', cast: [YOU([['present', 'grin'], ['point', 'happy'], ['think', 'smirk']], t(0.3, 0.1), {gaze: 'cam'}), MOM([['cross', 'smug'], ['talk', 'neutral']]), KID([['bounce', 'happy'], ['cheer', 'grin']])],
    cam: {sub: ['woman', 'youngman', 'kid'], size: 'WS', az: -18, el: 10, push: 1.05, two: true, size2: 'FS'}},
  {name: 'c05', loc: 'town', cast: [YOU([['point', 'grin'], ['proud', 'smug']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MS', az: 14, push: 1.06}},
  // ---------------- myth 1: head heat ----------------
  {name: 'h01', loc: 'town', cast: [MOM([['present', 'smug'], ['point', 'angry']]), YOU([['shrug', 'tired'], ['cross', 'neutral']], t(0.3, 0.1), {gaze: 'woman'})], cam: {sub: ['woman', 'youngman'], size: 'MS', az: -8, push: 1.06}},
  {name: 'h02', loc: 'town', cast: [YOU([['shiver', 'tired'], ['ouch', 'tired']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: 10, push: 1.05}},
  {name: 'h03', loc: 'lab', sepia: true, cast: [SOLDIER([['proud', 'neutral'], ['present', 'smirk'], ['point', 'neutral']], l(-0.6, 0.6), {gaze: 'cam'}), DOC([['think', 'neutral'], ['talk', 'neutral']], l(0.4, 0.1), {gaze: 'man'})],
    cam: {sub: ['man', 'goldman'], size: 'FS', az: 6, el: 6, push: 1.06, two: true, size2: 'MS'}},
  {name: 'h04', loc: 'lab', sepia: true, cast: [SOLDIER([['think', 'neutral'], ['shrug', 'surprised']], l(-0.6, 0.6), {gaze: 'cam'})], cam: {sub: ['man'], size: 'MCU', az: -10, push: 1.06}},
  {name: 'h05', loc: 'lab', sepia: true, cast: [SOLDIER([['shiver', 'tired'], ['tired', 'worried']]), DOC([['think', 'neutral'], ['point', 'neutral'], ['present', 'smirk']], TECH, {gaze: 'port'})],
    cam: {sub: ['prop:port', 'goldman'], size: 'MS', az: 10, el: 4, push: 1.05, two: true}},
  {name: 'h06', loc: 'lab', sepia: true, cast: [SOLDIER([['shiver', 'tired'], ['ouch', 'tired']])], cam: {sub: ['prop:portface'], size: 'MCU', az: 4, push: 1.08}},
  {name: 'h07', loc: 'lab', cast: [VOL([['shiver', 'worried'], ['tired', 'tired']]), DOC([['present', 'neutral'], ['think', 'neutral'], ['point', 'smirk']], TECH, {gaze: 'port'})],
    cam: {sub: ['prop:port', 'goldman'], size: 'MS', az: -8, push: 1.05, two: true}},
  {name: 'h08', loc: 'lab', cast: [DOC([['point', 'smirk'], ['present', 'happy']], TECH, {gaze: 'cam'})], cam: {sub: ['goldman'], size: 'MCU', az: 12, push: 1.05}},
  {name: 'h09', loc: 'lab', cast: [DOC([['talk', 'neutral'], ['proud', 'smug']], TECH, {gaze: 'cam'}), DOC2([['think', 'neutral'], ['cross', 'smirk']], l(-0.85, 0.4), {gaze: 'goldman'})], cam: {sub: ['magee', 'goldman'], size: 'MS', az: -6, push: 1.05}},
  {name: 'h10', loc: 'town', cast: [YOU([['proud', 'happy'], ['present', 'smirk']], t(0.3, 0.1), {gaze: 'cam'}), MOM([['cross', 'smirk'], ['shrug', 'neutral']])], cam: {sub: ['woman', 'youngman'], size: 'MS', az: 10, push: 1.06}},
  {name: 'h11', loc: 'town', cast: [YOU([['cheer', 'grin'], ['proud', 'smug']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: -12, push: 1.06}},
  // ---------------- myth 2: cold gives you a cold ----------------
  {name: 'k01', loc: 'town', cast: [MOM([['point', 'angry'], ['cross', 'worried']]), YOU([['shiver', 'worried'], ['shrug', 'tired']], t(0.3, 0.1), {gaze: 'woman'})], cam: {sub: ['woman', 'youngman'], size: 'MS', az: 8, push: 1.06}},
  {name: 'k02', loc: 'lab', cast: [DOC([['present', 'neutral'], ['point', 'smirk']], TECH, {gaze: 'cam'})], cam: {sub: ['goldman'], size: 'MCU', az: -10, push: 1.05}},
  {name: 'k03', loc: 'wild', cast: [YOU([['shiver', 'tired'], ['cross', 'tired'], ['shrug', 'worried']], w(0, 0), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'FS', az: 12, el: 6, push: 1.06, two: true, size2: 'MS'}},
  {name: 'k04', loc: 'town', cast: [YOU([['talk', 'neutral'], ['lookSide', 'neutral']], t(0.3, 0.1)), MOM([['talk', 'happy'], ['shrug', 'neutral']]), KID([['bounce', 'happy'], ['idle', 'happy']]), {who: 'shopper', p: t(1.1, 0.35), acts: [['talk', 'happy'], ['present', 'smirk']], gaze: 'youngman'}, {who: 'shopper2', p: t(-1.55, 0.3), acts: [['talk', 'smirk'], ['lookSide', 'neutral']], gaze: 'woman'}],
    cam: {sub: ['shopper2', 'woman', 'youngman', 'shopper'], size: 'FS', az: -12, el: 6, push: 1.04, two: true}},
  {name: 'k05', loc: 'lab', cast: [DOC([['eureka', 'grin'], ['point', 'smirk']], TECH, {gaze: 'cam'})], cam: {sub: ['goldman'], size: 'MS', az: 10, push: 1.06}},
  {name: 'k06', loc: 'lab', cast: [VOL([['shiver', 'tired'], ['cross', 'tired']]), DOC([['think', 'neutral'], ['present', 'neutral'], ['point', 'smirk']], TECH, {gaze: 'port'})],
    cam: {sub: ['prop:port', 'goldman'], size: 'MS', az: -8, push: 1.04, two: true}},
  {name: 'k07', loc: 'lab', cast: [VOL([['tired', 'tired'], ['shiver', 'worried']])], cam: {sub: ['prop:portface'], size: 'MCU', az: 6, push: 1.05, two: true}},
  {name: 'k08', loc: 'lab', cast: [DOC([['shrug', 'shock'], ['point', 'worried']], TECH, {gaze: 'cam'}), DOC2([['think', 'worried'], ['cross', 'neutral']], l(-0.85, 0.4), {gaze: 'goldman'})], cam: {sub: ['magee', 'goldman'], size: 'MS', az: 14, push: 1.05}},
  {name: 'k09', loc: 'town', cast: [YOU([['think', 'neutral'], ['point', 'smirk']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MS', az: -10, push: 1.06}},
  {name: 'k10', loc: 'town', cast: [YOU([['proud', 'smug'], ['wink', 'wink']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: 8, push: 1.05}},
  // ---------------- myth 3: alcohol ----------------
  {name: 'a01', loc: 'wild', fire: true, cast: [TRAV([['present', 'happy'], ['wink', 'wink']], w(-0.25, 0.35), {gaze: 'cam'}), YOU([['idle', 'neutral'], ['lookSide', 'surprised']], w(0.55, 0.15), {gaze: 'rancher'})],
    cam: {sub: ['rancher', 'youngman'], size: 'MS', az: 10, push: 1.06}},
  {name: 'a02', loc: 'wild', fire: true, cast: [TRAV([['cheer', 'grin'], ['present', 'happy']], w(-0.25, 0.35), {gaze: 'cam'})], cam: {sub: ['rancher'], size: 'MCU', az: -8, push: 1.05, two: true}},
  {name: 'a03', loc: 'wild', fire: true, cast: [TRAV([['flex', 'happy'], ['proud', 'smug']], w(-0.25, 0.35), {gaze: 'cam'}), DOC([['point', 'neutral'], ['present', 'smirk']], w(0.75, 0.1), {gaze: 'rancher'})],
    cam: {sub: ['rancher', 'goldman'], size: 'MS', az: 14, push: 1.05, two: true}},
  {name: 'a04', loc: 'wild', fire: true, cast: [TRAV([['shiver', 'tired'], ['tired', 'worried']], w(-0.25, 0.35), {gaze: 'cam'}), DOC([['point', 'angry'], ['cross', 'worried']], w(0.75, 0.1), {gaze: 'rancher'})],
    cam: {sub: ['rancher', 'goldman'], size: 'MS', az: -12, push: 1.05, two: true}},
  {name: 'a05', loc: 'wild', cast: [{who: 'shopper2', p: w(-2.2, 1.0), walk: w(1.4, 1.2), acts: [['tiredWalk', 'tired']], gaze: 'cam'}], cam: {sub: ['shopper2'], size: 'WS', az: 18, el: 10, push: 1.05, two: true}},
  {name: 'a06', loc: 'town', cast: [YOU([['think', 'neutral'], ['lookSide', 'surprised'], ['present', 'smirk']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MS', az: 10, push: 1.05, two: true}},
  {name: 'a07', loc: 'wild', cast: [{who: 'shopper2', p: w(-0.2, 0.3), acts: [['shrug', 'surprised'], ['lookSide', 'neutral']], gaze: 'cam'}], cam: {sub: ['shopper2'], size: 'MS', az: -10, push: 1.05, two: true}},
  {name: 'a08', loc: 'wild', fire: true, cast: [DOC([['point', 'angry'], ['cross', 'angry']], w(0.75, 0.1), {gaze: 'rancher'}), TRAV([['shrug', 'worried'], ['slump', 'sad']], w(-0.25, 0.35), {gaze: 'goldman'})], cam: {sub: ['rancher', 'goldman'], size: 'MS', az: 12, push: 1.05}},
  {name: 'a09', loc: 'wild', fire: true, cast: [TRAV([['slump', 'sad'], ['shrug', 'tired']], w(-0.25, 0.35), {gaze: 'cam'})], cam: {sub: ['rancher'], size: 'MCU', az: -6, push: 1.05}},
  // ---------------- myth 4: frostbite ----------------
  {name: 'f01', loc: 'wild', cast: [YOU([['shiver', 'worried'], ['ouch', 'tired']], w(0.4, 0.1), {gaze: 'rancher'}), TRAV([['point', 'smirk'], ['push', 'smirk']], w(-0.5, 0.3), {gaze: 'youngman'})], cam: {sub: ['rancher', 'youngman'], size: 'MS', az: 8, push: 1.06}},
  {name: 'f02', loc: 'wild', cast: [YOU([['ouch', 'tired'], ['shiver', 'worried']], w(0.4, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: -10, push: 1.05, two: true}},
  {name: 'f03', loc: 'wild', cast: [TRAV([['push', 'smirk'], ['point', 'grin']], w(-0.5, 0.3), {gaze: 'youngman'}), YOU([['bounce', 'shock'], ['shrug', 'worried']], w(0.4, 0.1), {gaze: 'rancher'})], cam: {sub: ['rancher', 'youngman'], size: 'MS', az: 12, push: 1.05, two: true}},
  {name: 'f04', loc: 'lab', cast: [DOC([['point', 'angry'], ['cross', 'neutral']], TECH, {gaze: 'cam'})], cam: {sub: ['goldman'], size: 'MS', az: -8, push: 1.06}},
  {name: 'f05', loc: 'lab', cast: [DOC([['present', 'happy'], ['talk', 'neutral']], TECH, {gaze: 'cam'})], cam: {sub: ['goldman'], size: 'MCU', az: 10, push: 1.05}},
  {name: 'f06', loc: 'wild', fire: true, cast: [YOU([['think', 'neutral'], ['bounce', 'shock'], ['shrug', 'worried']], w(0.1, 0.25), {gaze: 'cam'})], cam: {sub: ['youngman', 'prop:fire'], size: 'MS', az: -12, push: 1.05, two: true}},
  {name: 'f07', loc: 'wild', cast: [YOU([['proud', 'smug'], ['wink', 'wink']], w(0.4, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: 8, push: 1.05}},
  // ---------------- myth 5: eating snow ----------------
  {name: 's01', loc: 'wild', cast: [YOU([['tiredWalk', 'tired']], w(-1.6, 0.9), {walk: w(0.3, 0.2), gaze: 'cam'})], cam: {sub: ['youngman'], size: 'FS', az: 14, el: 6, push: 1.05}},
  {name: 's02', loc: 'wild', cast: [YOU([['think', 'surprised'], ['present', 'happy']], w(0.3, 0.2), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MS', az: -8, push: 1.06}},
  {name: 's03', loc: 'lab', cast: [DOC([['talk', 'neutral'], ['present', 'smirk'], ['point', 'neutral']], TECH, {gaze: 'cam'})], cam: {sub: ['goldman'], size: 'MS', az: 10, push: 1.05, two: true}},
  {name: 's04', loc: 'wild', cast: [YOU([['shiver', 'tired'], ['ouch', 'tired']], w(0.3, 0.2), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: -12, push: 1.05, two: true}},
  {name: 's05', loc: 'wild', cast: [YOU([['slump', 'sad'], ['shiver', 'tired']], w(0.3, 0.2), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MS', az: 10, push: 1.05}},
  {name: 's06', loc: 'wild', fire: true, cast: [YOU([['present', 'happy'], ['proud', 'smug'], ['eureka', 'grin']], w(0.1, 0.25), {gaze: 'cam'})], cam: {sub: ['youngman', 'prop:fire'], size: 'MS', az: -10, push: 1.05, two: true}},
  {name: 's07', loc: 'wild', fire: true, cast: [YOU([['proud', 'grin'], ['cheer', 'grin']], w(0.1, 0.25), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: 8, push: 1.05}},
  // ---------------- the true one: brown fat ----------------
  {name: 'b01', loc: 'town', cast: [MOM([['proud', 'smug'], ['point', 'smirk']]), YOU([['shrug', 'surprised'], ['think', 'neutral']], t(0.3, 0.1), {gaze: 'woman'})], cam: {sub: ['woman', 'youngman'], size: 'MS', az: 10, push: 1.05, two: true}},
  {name: 'b02', loc: 'wild', cast: [YOU([['shiver', 'tired'], ['cross', 'tired']], w(0.3, 0.2), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: -8, push: 1.06}},
  {name: 'b03', loc: 'lab', cast: [SOLDIER([['shiver', 'tired'], ['tired', 'neutral']]), DOC([['present', 'neutral'], ['point', 'smirk'], ['think', 'neutral']], TECH, {gaze: 'port'})], cam: {sub: ['prop:port', 'goldman'], size: 'MS', az: 12, push: 1.04, two: true}},
  {name: 'b04', loc: 'lab', cast: [DOC([['eureka', 'grin'], ['present', 'happy']], TECH, {gaze: 'cam'})], cam: {sub: ['goldman'], size: 'MCU', az: -10, push: 1.06}},
  {name: 'b05', loc: 'town', cast: [KID([['bounce', 'happy'], ['cheer', 'grin']], t(0.2, 0.3), {gaze: 'cam'}), MOM([['proud', 'happy'], ['cross', 'smirk']], t(-0.65, 0.1), {gaze: 'kid'})], cam: {sub: ['woman', 'kid'], size: 'MS', az: 8, push: 1.05}},
  {name: 'b06', loc: 'lab', cast: [VOL([['shiver', 'tired'], ['proud', 'happy']]), DOC([['think', 'neutral'], ['present', 'smirk'], ['point', 'happy']], TECH, {gaze: 'port'})], cam: {sub: ['prop:port', 'goldman'], size: 'MS', az: -12, push: 1.04, two: true}},
  {name: 'b07', loc: 'town', cast: [YOU([['flex', 'grin'], ['shrug', 'smirk'], ['think', 'neutral']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MS', az: 10, push: 1.05, two: true}},
  {name: 'b08', loc: 'town', cast: [YOU([['cheer', 'grin'], ['proud', 'smug']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: -8, push: 1.06}},
  // ---------------- true story: Anna ----------------
  {name: 'n01', loc: 'wild', cast: [], cam: {sub: ['prop:stream'], size: 'WS', az: 0, el: 12, push: 1.06}},
  {name: 'n02', loc: 'wild', cast: [ANNA([['walk', 'happy']], w(-2.6, 0.2), {walk: w(-0.4, 0.0), gaze: 'cam'}), {who: 'shopper', p: w(-3.4, 0.7), walk: w(-1.3, 0.6), acts: [['walk', 'happy']]}, {who: 'shopper2', p: w(-4.1, 0.2), walk: w(-2.0, 0.1), acts: [['walk', 'grin']]}],
    cam: {sub: ['youngwoman', 'shopper'], size: 'FS', az: 14, el: 6, push: 1.04, two: true}},
  {name: 'n03', loc: 'wild', cast: [{who: 'shopper', p: w(0.4, -1.2), acts: [['bounce', 'shock'], ['shrug', 'shock']], gaze: 'hole'}, {who: 'shopper2', p: w(-0.5, -1.0), acts: [['bounce', 'shock'], ['point', 'shock']], gaze: 'hole'}], cam: {sub: ['shopper', 'shopper2', 'prop:hole'], size: 'MS', az: 10, el: 10, push: 1.06}},
  {name: 'n04', loc: 'wild', cast: [{who: 'shopper', p: w(0.85, -1.4), acts: [['pull', 'rage'], ['pull', 'worried']], gaze: 'hole'}, {who: 'shopper2', p: w(0.05, -1.3), acts: [['pull', 'rage'], ['push', 'rage']], gaze: 'hole'}], cam: {sub: ['shopper', 'shopper2', 'prop:hole'], size: 'MS', az: -10, el: 10, push: 1.05}},
  {name: 'n05', loc: 'wild', cast: [{who: 'shopper', p: w(0.85, -1.4), acts: [['slump', 'sad'], ['tired', 'sad']], gaze: 'hole'}, {who: 'shopper2', p: w(0.05, -1.3), acts: [['slump', 'sad'], ['cross', 'worried']], gaze: 'hole'}], cam: {sub: ['shopper', 'shopper2'], size: 'MS', az: 8, push: 1.05}},
  {name: 'n06', loc: 'wild', cast: [DOC([['point', 'worried'], ['pull', 'rage']], w(1.0, -1.1), {gaze: 'hole'}), {who: 'shopper', p: w(-0.1, -0.9), acts: [['tired', 'sad'], ['shrug', 'worried']], gaze: 'hole'}, {who: 'shopper2', p: w(-0.8, -0.8), acts: [['cross', 'worried'], ['tired', 'sad']], gaze: 'hole'}],
    cam: {sub: ['goldman', 'shopper', 'shopper2', 'prop:hole'], size: 'MS', az: 12, el: 8, push: 1.05, two: true}},
  {name: 'n07', loc: 'lab', cast: [DOC([['think', 'worried'], ['point', 'worried']], TECH, {gaze: 'gauge'}), DOC2([['point', 'neutral'], ['cross', 'worried']], l(-0.85, 0.4), {gaze: 'goldman'})], cam: {sub: ['magee', 'goldman', 'prop:gauge'], size: 'MS', az: -8, push: 1.05, two: true}},
  {name: 'n08', loc: 'lab', cast: [DOC([['shrug', 'shock'], ['think', 'worried']], TECH, {gaze: 'cam'})], cam: {sub: ['goldman'], size: 'MCU', az: 10, push: 1.06}},
  {name: 'n09', loc: 'lab', cast: [DOC2([['talk', 'angry'], ['point', 'angry'], ['proud', 'neutral']], l(-0.85, 0.4), {gaze: 'cam'}), DOC([['think', 'worried'], ['lookSide', 'neutral']], TECH, {gaze: 'magee'})], cam: {sub: ['magee', 'goldman'], size: 'MS', az: -6, push: 1.05, two: true}},
  {name: 'n10', loc: 'lab', cast: [DOC([['pull', 'rage'], ['think', 'worried']], TECH, {gaze: 'gauge'}), DOC2([['point', 'neutral'], ['lookSide', 'worried']], l(-0.85, 0.4), {gaze: 'gauge'})], cam: {sub: ['goldman', 'prop:gauge'], size: 'MS', az: 14, push: 1.05}},
  {name: 'n11', loc: 'lab', cast: [DOC([['cheer', 'grin'], ['eureka', 'grin']], TECH, {gaze: 'magee'}), DOC2([['cheer', 'grin'], ['proud', 'happy']], l(-0.85, 0.4), {gaze: 'goldman'})], cam: {sub: ['magee', 'goldman'], size: 'MS', az: -10, push: 1.06}},
  {name: 'n12', loc: 'lab', cast: [ANNA([['tired', 'tired'], ['idle', 'surprised'], ['tiredWalk', 'tired']], l(-0.6, 0.45), {gaze: 'cam'}), DOC([['present', 'happy'], ['proud', 'happy']], TECH, {gaze: 'youngwoman'})], cam: {sub: ['youngwoman', 'goldman'], size: 'MS', az: 8, push: 1.04, two: true}},
  {name: 'n13', loc: 'lab', cast: [ANNA([['proud', 'happy'], ['wave', 'happy']], l(-0.6, 0.45), {gaze: 'cam'}), DOC([['cheer', 'grin'], ['present', 'happy']], TECH, {gaze: 'youngwoman'})], cam: {sub: ['youngwoman', 'goldman'], size: 'MS', az: -12, push: 1.05, two: true}},
  {name: 'n14', loc: 'wild', cast: [], cam: {sub: ['prop:stream'], size: 'WS', az: 10, el: 10, push: 1.06, two: true}},
  // ---------------- recap + outro ----------------
  {name: 'e01', loc: 'town', cast: [YOU([['present', 'happy'], ['think', 'smirk']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MS', az: 10, push: 1.05}},
  {name: 'e02', loc: 'town', cast: [YOU([['talk', 'happy'], ['point', 'smirk'], ['present', 'happy']], t(0.3, 0.1), {gaze: 'cam'}), MOM([['shrug', 'surprised'], ['cross', 'smirk']]), KID([['bounce', 'happy'], ['idle', 'happy']])],
    cam: {sub: ['woman', 'youngman', 'kid'], size: 'MS', az: -10, push: 1.04, two: true}},
  {name: 'e03', loc: 'town', cast: [YOU([['flex', 'grin'], ['proud', 'smug']], t(0.3, 0.1), {gaze: 'cam'})], cam: {sub: ['youngman'], size: 'MCU', az: 8, push: 1.05}},
  {name: 'e04', loc: 'town', cast: [YOU([['wave', 'happy'], ['point', 'grin'], ['wave', 'grin']], t(0.3, 0.1), {gaze: 'cam'}), MOM([['wave', 'happy'], ['proud', 'happy']], t(-0.75, 0), {gaze: 'cam'})], cam: {sub: ['woman', 'youngman'], size: 'MS', az: -8, push: 1.04, two: true, size2: 'FS'}},
];
