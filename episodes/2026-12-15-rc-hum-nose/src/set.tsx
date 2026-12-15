// SET - "Hum with your nose pinched": the living ROOM with the science BOARD on an easel + story props (all driven by stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Room, BoardFX, KidProps} from './hum';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'hum/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st}) => (<>
  <Room f={f} /><BoardFX fx={st.fx.board} /><KidProps fx={st.fx.kid} />
</>);
export const SetAfter: React.FC<P> = () => null;
