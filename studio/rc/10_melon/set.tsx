// SET - "Seedless watermelons": the 1930s downtown kit (street + shops) + the MELON LAB board, fruit stand and story props (stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {MelonSet, MelonFX} from './melon';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'melon/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st, tod}) => (<>
  <Town tod={tod} /><StreetClock hours={st.clock} /><MelonSet />
  {st.cars.map((c, i) => <Car key={i} c={c} />)}
  <MelonFX fx={st.fx.melon} />
</>);
export const SetAfter: React.FC<P> = () => null;
