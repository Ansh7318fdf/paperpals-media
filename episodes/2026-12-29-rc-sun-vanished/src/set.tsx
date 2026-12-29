// SET - "What if the Sun vanished?": the 1930s downtown kit (street + shops) + the SPACE board, the sky props and story props (stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {SunSet, SunFX} from './sun';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sun/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st, tod}) => (<>
  <Town tod={tod} /><StreetClock hours={st.clock} />{st.fx.su.board && <SunSet />}
  {st.cars.map((c, i) => <Car key={i} c={c} />)}
  <SunFX fx={st.fx.su} />
</>);
export const SetAfter: React.FC<P> = () => null;
