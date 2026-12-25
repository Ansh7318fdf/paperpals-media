// SET - "The giant steel ball inside Taipei 101": the city plaza with the tower, the observation deck with the damper + story props (stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {TaipeiSet, TaipeiFX} from './taipei';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'taipei/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st}) => (<><TaipeiSet /><TaipeiFX fx={st.fx.px} /></>);
export const SetAfter: React.FC<P> = () => null;
