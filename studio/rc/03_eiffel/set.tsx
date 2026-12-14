// SET - "Eiffel": the downtown kit dressed as Paris 1925 (paris_data.ts) + the Eiffel Tower vista + the Crillon suite + story props.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import './paris_data';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car, ThingsView} from '../../engine/kits/downtown/street';
import {EiffelVista, Suite, ParisProps} from './paris';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'eiffel/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, cam, tod}) => (<>
  <Town tod={tod} /><StreetClock hours={st.clock} /><EiffelVista rust={st.fx.rust ?? 0} /><Suite />
  {st.cars.map((c, i) => <Car key={i} c={c} />)}
  <ThingsView t={st.things} f={f} cam={cam} /><ParisProps fx={st.fx} f={f} />
</>);
export const SetAfter: React.FC<P> = () => null;
