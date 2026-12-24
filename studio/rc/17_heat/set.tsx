// SET - "Do you lose most of your heat through your head?": the snowy park + story props (stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SnowSet, HeatFX} from './heat';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'heat/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st}) => (<><SnowSet /><HeatFX fx={st.fx.hx} /></>);
export const SetAfter: React.FC<P> = () => null;
