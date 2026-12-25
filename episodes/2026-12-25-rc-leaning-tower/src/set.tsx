// SET - "Why hasn't the Leaning Tower of Pisa fallen?": the piazza with the tower, the cutaway exhibit + story props (stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {PisaSet, PisaFX} from './pisa';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'pisa/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st}) => (<><PisaSet /><PisaFX fx={st.fx.px} /></>);
export const SetAfter: React.FC<P> = () => null;
