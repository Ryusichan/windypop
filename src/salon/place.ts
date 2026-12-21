// 드레스 살롱: 그림을 놓을 자리 계산. 놀이 화면(Salon.tsx)과 맞추기 화면(tools/hair.html, tools/wear.html)이 같이 쓴다.
// 모든 그림은 1000×1300 한 틀에 놓인다. fit.json 이 처음 자리, hairfix.json·wearfix.json 이 보호자가 손본 값.
import FIT from './fit.json'
import HFIX from './hairfix.json'
import WFIX from './wearfix.json'

export type Fix = { dx: number; dy: number; k: number; ears?: boolean; a?: number; o?: number }
export type Fixes = Record<string, Fix>
export const FITS = FIT as unknown as Record<string, number[]>
export const HAIR_FIX = HFIX as unknown as Fixes
export const WEAR_FIX = WFIX as unknown as Fixes
/** 손님 번호와 드레스를 입었는지만 있으면 된다 */
export interface Who { g: number; d?: string; h?: string }

/** 손님 몸 이름 (드레스를 입으면 어깨끈 없는 몸) */
export const bodyOf = (l: Who) => (l.d ? 's' : 't') + String(l.g).padStart(2, '0')

/** 머리 자리. 손본 값: 머리 상자 가운데를 붙잡고 k 배, 그다음 dx·dy 만큼 옮긴다. 다섯째 값은 왕관이 앉을 높이 */
export function hairBox(h: string, hf: Fixes = HAIR_FIX): number[] {
  const [x, y, w, hh, seat = 0] = FITS[h], f = hf[h]
  if (!f) return [x, y, w, hh, seat]
  const cx = x + w / 2, cy = y + hh / 2, top = 150 + seat // 왕관 자리 (몸 꼭대기 150 기준)
  return [cx - (w * f.k) / 2 + f.dx, cy - (hh * f.k) / 2 + f.dy, w * f.k, hh * f.k, cy + (top - cy) * f.k + f.dy - 150]
}

/** 머리·왕관·귀걸이는 1번 손님(gref)에 맞춰 놓여 있다. 손님마다 머리 가운데·눈 높이·머리 폭(fit 'gt01' 등)으로 옮기고 키운다 */
export function toGuest(b: number[], l?: Who) {
  if (!l) return b
  const [gx, gy, k] = FITS['g' + bodyOf(l)], [rx, ry] = FITS.gref
  return [gx + (b[0] - rx) * k, gy + (b[1] - ry) * k, b[2] * k, b[3] * k]
}

/** 드레스·목걸이·신발은 기준 몸(bref = s01)에 맞춰 놓여 있다. 손님마다 어깨 높이·어깨 폭·두 발 자리(fit 'bt01' 등)로 옮긴다 */
function toBody(k: string, b: number[], l: Who) {
  const [sh, sw, fl, fr] = FITS['b' + bodyOf(l)], [rsh, rsw, rfl, rfr] = FITS.bref, s = sw / rsw
  switch (k[0]) {
    // 드레스: 어깨 폭만큼 옆으로 넓히고 어깨 높이만큼 내린다 (길이는 그대로)
    case 'd': return [500 + (b[0] - 500) * s, b[1] + sh - rsh, b[2] * s, b[3]]
    // 목걸이: 어깨 가운데를 붙잡고 어깨 폭만큼 키운다
    case 'n': return [500 + (b[0] - 500) * s, sh + (b[1] - rsh) * s, b[2] * s, b[3] * s]
    // 신발: 그 발 자리로 옮긴다
    case 'f': return [b[0] + (k.endsWith('L') ? fl - rfl : fr - rfr), b[1], b[2], b[3]]
  }
  return b
}

/** 손본 값 이름: 짝(귀걸이 e01L·e01R, 신발 f01L·f01R)은 하나로 */
export const fixId = (k: string) => (k[0] === 'e' || k[0] === 'f') && /[LR]$/.test(k) ? k.slice(0, -1) : k

/** 손본 값을 기준 자리에 얹는다: 가운데를 붙잡고 k 배, 그다음 dx·dy. 짝은 dx 만큼 서로 벌어진다 */
export function fixed(k: string, b: number[], wf: Fixes = WEAR_FIX) {
  const f = wf[fixId(k)]
  if (!f) return b
  const dx = k.endsWith('L') && fixId(k) !== k ? -f.dx : f.dx, cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2
  return [cx - (b[2] * f.k) / 2 + dx, cy - (b[3] * f.k) / 2 + f.dy, b[2] * f.k, b[3] * f.k]
}

/** 놓을 자리. 왕관은 쓴 머리의 정수리 높이(머리 자리의 다섯째 값)만큼 내리거나 올린다 */
export function boxOf(k: string, l?: Who, wf: Fixes = WEAR_FIX, hf: Fixes = HAIR_FIX): number[] {
  if (k[0] === 'h') return toGuest(hairBox(k, hf).slice(0, 4), l)
  const [x, y, w, h] = FITS[k]
  const b = fixed(k, [x, y + (k[0] === 'c' && l?.h ? hairBox(l.h, hf)[4] : 0), w, h], wf)
  if (!l) return b
  return k[0] === 'c' || k[0] === 'e' ? toGuest(b, l) : k[0] === 'd' || k[0] === 'n' || k[0] === 'f' ? toBody(k, b, l) : b
}

/** 긴소매 드레스: 소매 끝(손목이 올 곳) [왼 x, y, 오른 x, y] — 드레스 그림 안에서의 비율(0~1). 드레스 자리를 손봐도 따라간다.
 * 이 드레스를 입으면 몸의 팔을 지우고(팔 가리개 ws…, tools/salon-arms.py) 손만 소매 끝에 그린다. 그래야 소매 옆으로 팔 살이 보이지 않는다.
 * 다섯째 값이 1 이면 손을 드레스 위에 그린다 (종 모양 소매: 소매 끝이 치마 앞에 있어서 아래에 그리면 치마에 가려진다). 손목 쪽은 부드럽게 사라져 소매 끝 뒤에서 나온 것처럼 보인다 */
export const SLEEVE: Record<string, number[]> = { d05: [0.305, 0.36, 0.694, 0.36, 1], d18: [0.08, 0.602, 0.929, 0.602], d22: [0.194, 0.39, 0.816, 0.39], d24: [0.196, 0.381, 0.814, 0.381] }
/** 손 조각: [몸 그림에서 오릴 네모 x, y, 폭, 높이, 옮길 dx, dy] 둘 (왼손, 오른손) */
export function hands(l: Who, wf: Fixes = WEAR_FIX) {
  const [, , , , lx, ly, rx, ry] = FITS['w' + bodyOf(l)], c = SLEEVE[l.d!], [x, y, w, h] = boxOf(l.d!, l, wf)
  return [[lx, ly, c[0], c[1]], [rx, ry, c[2], c[3]]].map(([wx, wy, fx, fy]) => [wx - 50, wy - 8, 95, 123, x + w * fx - wx, y + h * fy - wy])
}
/** 짧은 소매 드레스: 팔을 벌릴 각도(도, 곧은 아래에서 바깥으로). 드레스 그림의 소매가 향한 쪽으로 팔을 돌려야 소매에서 팔이 바로 나온다.
 * 맞추기 화면(tools/wear.html)에서 손본 값(wearfix 의 a)이 있으면 그것을 쓴다. 1 보다 작으면 돌리지 않는다 */
export const ARM: Record<string, number> = { d03: 20, d04: 18, d06: 22, d08: 20, d10: 18, d11: 20, d14: 20, d15: 20, d17: 20, d20: 22, d27: 18, d28: 20, d29: 20 }
/** 팔 돌리기: [[왼 어깨 축 x, y, 돌릴 각도], [오른 …]] (fit 'js01' 등 = 축과 그 몸의 원래 팔 기울기, tools/salon-arms.py). 안 돌리면 null */
export function armTurn(l: Who, wf: Fixes = WEAR_FIX): number[][] | null {
  if (!l.d) return null
  const a = wf[l.d]?.a ?? ARM[l.d], j = FITS['j' + bodyOf(l)]
  if (!j || a == null || a < 1) return null
  return [[j[0], j[1], a - j[2]], [j[3], j[4], j[5] - a]]
}
/** 몸통 띠(겨드랑이~엉덩이): 드레스를 입으면 여기서는 드레스가 덮은 곳에만 몸통을 그린다 — 드레스 옆으로 몸이 비치지 않게 (팔은 그대로) */
export const torsoBand = (l: Who) => [0, FITS['j' + bodyOf(l)][1] + 45, 1000, 195]
/** 아래팔과 손을 드레스 위에 한 번 더 그린다 (넓은 치마에 손이 가려지지 않게). 긴소매는 빼고, 손본 값 o 가 0 이면 끈다.
 * [[어깨 축 x, y, 돌릴 각도(안 돌리면 0), 여기부터 아래를 그릴 높이(팔꿈치쯤, 돌리기 전 자리)], [오른 …]] */
export function armOver(l: Who, wf: Fixes = WEAR_FIX): number[][] | null {
  if (!l.d || SLEEVE[l.d] || wf[l.d]?.o === 0) return null
  const j = FITS['j' + bodyOf(l)], w = FITS['w' + bodyOf(l)], t = armTurn(l, wf)
  if (!j || !w) return null
  return [0, 1].map((i) => [j[i * 3], j[i * 3 + 1], t ? t[i][2] : 0, j[i * 3 + 1] + (w[5 + i * 2] - j[i * 3 + 1]) * 0.55])
}
/** 팔을 돌릴 때 어깨 바깥쪽: 여기서는 드레스(소매)가 덮은 곳에만 살을 그린다 — 소매 위로 어깨 살이 삐져나오지 않게 */
export const armZones = (t: number[][]) => [[0, 0, t[0][0], t[0][1] + 30], [t[1][0], 0, 1000 - t[1][0], t[1][1] + 30]]
/** 어깨를 가려도 되는 드레스 = 소매가 어깨를 덮는 것(ARM 에 든 것)만. 어깨가 드러나는 드레스(끈·오프숄더)는 팔을 돌려도 어깨 살을 그대로 둔다 */
export const shoulderZones = (l: Who, wf: Fixes = WEAR_FIX) => { const t = l.d && ARM[l.d] && !SLEEVE[l.d] ? armTurn(l, wf) : null; return t ? armZones(t) : [] }

// 개발 때: 맞추기 화면이 hairfix.json·wearfix.json 을 저장할 때마다 화면 전체가 새로 고쳐지지 않게, 이 파일에서 바뀜을 받아 둔다
// (놀이 화면은 다음에 열 때 새 값을 쓴다)
if (import.meta.hot) import.meta.hot.accept(() => {})
