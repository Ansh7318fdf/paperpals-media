// SET - "Raw or boiled egg": the KITCHEN with the island + the eggs and story props (all driven by stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Kitchen, EggFX} from './egg';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'egg/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st}) => (<>
  <Kitchen f={f} /><EggFX fx={st.fx.egg} />
</>);
export const SetAfter: React.FC<P> = () => null;
