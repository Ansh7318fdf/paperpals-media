// SET - "Why onions make you cry": the 1930s downtown kit (street + shops) + the ONION LAB board, prep table and story props (stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {OnionSet, OnionFX} from './onion';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'onion/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st, tod}) => (<>
  <Town tod={tod} /><StreetClock hours={st.clock} /><OnionSet />
  {st.cars.map((c, i) => <Car key={i} c={c} />)}
  <OnionFX fx={st.fx.onion} />
</>);
export const SetAfter: React.FC<P> = () => null;
