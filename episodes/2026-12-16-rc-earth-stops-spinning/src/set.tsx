// SET - "If Earth stopped spinning": the downtown kit as an ordinary 1930s street + the SPACE set (x 200) + story props.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import './spin_data';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car, ThingsView} from '../../engine/kits/downtown/street';
import {Space, StreetProps} from './spin';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'spin/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, cam, tod}) => (<>
  <Town tod={tod} /><StreetClock hours={st.clock} />
  {st.cars.map((c, i) => <Car key={i} c={c} />)}
  <ThingsView t={st.things} f={f} cam={cam} /><StreetProps fx={st.fx.street} />
  <Space fx={st.fx.space} f={f} />
</>);
export const SetAfter: React.FC<P> = () => null;
