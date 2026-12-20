// SET - "Why airplane food tastes bland": the AIRLINER CABIN + the meal tray and story props (all driven by stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Cabin, PlaneFX} from './plane';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'plane/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st}) => (<>
  <Cabin f={f} /><PlaneFX fx={st.fx.plane} />
</>);
export const SetAfter: React.FC<P> = () => null;
