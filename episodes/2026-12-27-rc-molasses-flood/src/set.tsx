// SET - "The Great Molasses Flood": the downtown kit dressed as Boston's North End 1919 (molasses_data.ts) + the harbour lot with the
// tank + the Harvard lab + story props (stage().fx).
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import './molasses_data';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {MolassesSet, MolassesFX} from './molasses';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'molasses/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st, tod}) => (<><Town tod={tod} /><StreetClock hours={st.clock} /><MolassesSet /><MolassesFX fx={st.fx.mx} /></>);
export const SetAfter: React.FC<P> = () => null;
