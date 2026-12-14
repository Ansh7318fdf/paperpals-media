// PARIS 1925 dressing of the downtown kit (pure data, no three/React): French shop signs, no skyscrapers, the Eiffel Tower
// at the end of the street vista, the Hotel de Crillon suite interior (x 100..111). Imported by set.tsx AND solids.ts so the
// render and the checkers see the same world.
import {UNITS, TOWERS, LAMPS_N, type Box} from '../../engine/kits/downtown/townData';
export type V3 = [number, number, number];

const FR: Record<string, [string, string?]> = {
  'HATS & DRY GOODS': ['CHAPELLERIE'], 'THE OKLAHOMA NEWS': ['LE PETIT JOURNAL', 'JOURNAL'], 'DRUG STORE': ['PHARMACIE', 'PHARMACIE'],
  'FIRST NATIONAL BANK': ['BANQUE DE PARIS'], 'SHOES': ['CHAUSSURES'], 'CAFE': ['CAFÉ DE LA PAIX'], 'HOTEL LEE': ['HÔTEL DE CRILLON', 'HÔTEL'],
  'BAKERY': ['BOULANGERIE'], 'HARDWARE': ['QUINCAILLERIE', 'OUTILS'], 'BARBER SHOP': ['COIFFEUR'], 'FIVE & DIME': ['BAZAR', 'BAZAR'],
  'RIALTO': ['CINÉMA', 'CINÉMA'], 'TAILOR': ['TAILLEUR'], 'HOTEL KINGKADE': ['GRAND HÔTEL', 'HÔTEL'],
  'FURNITURE': ['MEUBLES'], 'JEWELER': ['BIJOUTERIE', 'MONTRES'], "MEN'S WEAR": ['MODE HOMME'], 'RADIO SHOP': ['T.S.F. RADIO'],
  'DEPARTMENT STORE': ['GRANDS MAGASINS', 'MAGASINS'], 'DINER': ['BRASSERIE'], 'LAUNDRY': ['BLANCHISSERIE'], 'BOOKS': ['LIBRAIRIE'],
  'MUSIC': ['MUSIQUE', 'DISQUES'], 'TOYS': ['JOUETS'], 'OFFICE SUPPLY': ['PAPETERIE'], 'FLORIST': ['FLEURISTE'], 'INSURANCE': ['ASSURANCES'], 'GARAGE': ['GARAGE', 'ESSENCE'],
};
let done = false;
export function frenchify() {
  if (done) return; done = true;
  for (const u of UNITS) { const t = FR[u.sign]; if (!t) continue; u.sign = t[0]; if (u.blade) u.blade = t[1] ?? u.blade; }
  UNITS.push({x0: -4.1, x1: 4.1, side: 1, floors: 3, wall: 'brickY', trim: '#f2e3c0', sign: 'POSTES ET TÉLÉGRAPHES', signBg: '#1f3b8a', signFg: '#f6e7b4', disp: 2, door: 0});   // fills the grocery gap
  TOWERS.length = 0;
  const li = LAMPS_N.indexOf(24.75); if (li >= 0) LAMPS_N[li] = 17.2;   // keep the lamp post out of the hook's sight line   // Paris 1925: no skyscrapers, the street vista ends at the Eiffel Tower
}
frenchify();

// ---- the Eiffel Tower: at the far west end of the street axis (seen down the street from the near sidewalk) ----
export const TOWER: V3 = [-125, 0, 13];
export const TOWER_H = 88;

// ---- street spots (near sidewalk, z 4.25..8.3; cafe x 30.4..36, hotel x 36..42 with its door at x 39) ----
export const CAFE_TABLE: V3 = [35.0, 0, 6.3];
export const HOTEL_DOOR: V3 = [39, 0, 4.6];
export const HOOK_SPOT: V3 = [28.6, 0, 5.4];

// ---- Hotel de Crillon suite: back wall z = 0 (faces +z), side walls x = 100 / 111, open to +z ----
export const SUITE = {x0: 100, x1: 111, z1: 13, h: 3.9};
export const TABLE: V3 = [105.6, 0, 2.3];            // long meeting table centre
export const TABLE_W = 4.8, TABLE_D = 0.95, TABLE_H = 0.78;
export const DEALER_Z = 1.55;                         // dealers sit behind the table, facing +z
export const DEALER_X = [103.6, 104.4, 105.2, 106.0, 106.8, 107.6];
export const LUSTIG_TALK: V3 = [102.55, 0, 2.75];     // Lustig stands at the west end of the table
export const EASEL: V3 = [101.4, 0, 1.3];             // board "7,300 TONS OF IRON"
export const WINDOW_X = 108.8;                         // tall window with the tower view
export const SIDE_TABLE: V3 = [108.8, 0, 3.1];        // small round table by the window (the bribe + the payment)
export const PRIVATE_L: V3 = [107.95, 0, 3.0];        // Lustig by the window
export const PRIVATE_P: V3 = [109.65, 0, 3.05];       // Poisson by the window

export function parisSolids(): Box[] {
  const {x0, x1, h} = SUITE, [tx, , tz] = TABLE;
  return [
    [x0 - 0.3, x1 + 0.3, 0, h, -0.4, 0, 'suite back wall'], [x0 - 0.3, x0, 0, h, 0, SUITE.z1, 'suite west wall'], [x1, x1 + 0.3, 0, h, 0, SUITE.z1, 'suite east wall'],
    [tx - TABLE_W / 2, tx + TABLE_W / 2, 0, TABLE_H, tz - TABLE_D / 2, tz + TABLE_D / 2, 'meeting table'],
    [EASEL[0] - 0.4, EASEL[0] + 0.4, 0, 2.0, EASEL[2] - 0.25, EASEL[2] + 0.25, 'easel'],
  ];
}
