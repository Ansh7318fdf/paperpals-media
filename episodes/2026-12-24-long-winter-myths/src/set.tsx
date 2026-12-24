// SET - "Winter body myths": the snowed-in downtown kit, the WILD (snow plain, pines, tent, campfire, frozen stream), the LAB.
// Only the current shot's location is mounted.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {WildSet, TownSnow, LabSet, WinterFX} from './winter';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'winter/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st, cam, tod}) => { const fx = st.fx.wx; fx.cam = [cam.x, cam.y, cam.z]; return (<>
  {fx.loc === 'town' && <><Town tod={tod} /><StreetClock hours={st.clock} /><TownSnow />{st.cars.map((c, i) => <Car key={i} c={c} />)}</>}
  {fx.loc === 'wild' && <WildSet />}
  {fx.loc === 'lab' && <LabSet />}
  <WinterFX fx={fx} />
</>); };
export const SetAfter: React.FC<P> = () => null;
