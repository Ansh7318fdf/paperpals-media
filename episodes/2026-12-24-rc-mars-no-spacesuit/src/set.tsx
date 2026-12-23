// SET - "Mars without a spacesuit": the MARS plain + hab, the 1966 LAB (vacuum chamber, console) and story props (stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {MarsSet, LabSet, MarsFX} from './mars';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'mars/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st, cam}) => { st.fx.mx.cam = [cam.x, cam.y, cam.z]; return (<>
  <MarsSet /><LabSet />
  <MarsFX fx={st.fx.mx} />
</>); };
export const SetAfter: React.FC<P> = () => null;
