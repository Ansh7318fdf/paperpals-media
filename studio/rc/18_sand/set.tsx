// SET - "How did Egyptians move giant statues? Wet sand.": the desert, the tomb cliff with the painting, the lab + story props (stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SandSet, SandFX} from './sand';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sand/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st}) => (<><SandSet /><SandFX fx={st.fx.sx} /></>);
export const SetAfter: React.FC<P> = () => null;
