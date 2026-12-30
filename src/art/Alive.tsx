// 다 칠한 그림이 살아 움직이는 끝 장면 (기획 v2 A02, 비미부 대조 3장 다): 아이가 칠한 그 색 그대로 움직인다.
// 칠한 종이를 그림으로 떠서 움직일 조각을 밑그림 모양(마스크)대로 오려 겹친다. 나머지는 그 자리를 비운 채 그대로 둔다.
// 나비: 날개가 가운데 선을 축으로 접혔다 펴진다. 물고기: 물고기가 앞뒤로 헤엄치고 꼬리를 흔든다. 꽃밭: 꽃송이 셋이 줄기 끝을 축으로 바람에 까딱인다.
import './alive.css'

/** 밑그림(pages.tsx)과 같은 자리의 바깥선. 좌표는 밑그림 800×600 */
const WING = ['M10-30C60-220 290-260 310-130 324-30 200 30 14 10Z', 'M14 20C150 10 270 70 220 180 170 270 50 200 10 70Z']
const wings = (s: 1 | -1) => WING.map((d) => `<path transform="translate(400 290) scale(${s} 1)" d="${d}" stroke-width="16" stroke-linejoin="round"/>`).join('')
const FISH_BODY = '<path d="M120 300C180 140 430 130 580 300 430 470 180 460 120 300Z" stroke-width="16"/><path d="M330 180Q400 80 480 100 470 160 500 200Z" stroke-width="16" stroke-linejoin="round"/>'
const FISH_TAIL = '<path d="M560 300Q700 180 720 220 690 300 720 390 700 420 560 310Z" stroke-width="16" stroke-linejoin="round"/>'
/** 꽃밭의 꽃 셋: [x, 꽃 y, 크기] (pages.tsx 의 flowers 와 같다) */
const FLOWERS: [number, number, number][] = [[180, 270, 1.5], [400, 210, 1.8], [610, 300, 1.4]]
/** 꽃송이만 (줄기·잎·땅은 그대로 두어야 땅 선이 끊기지 않는다) */
const flower = ([x, y, s]: [number, number, number]) => `<circle cx="${x}" cy="${y}" r="${66 * s}"/>`
const svgUrl = (body: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="none">${body}</svg>`)}")`
/** 모양들을 검게 채운 마스크 (그 안만 보인다) */
const only = (shapes: string) => svgUrl(`<g fill="#000" stroke="#000">${shapes}</g>`)
/** 모양들을 비운 마스크 (그 밖만 보인다) */
const except = (shapes: string) => svgUrl(`<defs><mask id="m"><rect width="800" height="600" fill="#fff"/><g fill="#000" stroke="#000">${shapes}</g></mask></defs><rect width="800" height="600" fill="#000" mask="url(#m)"/>`)

type Part = { mask: string; cls: string; origin?: string }
type Spec = { label: string; ko: string; en: string; rest: string; group: string; parts: Part[] }
const SPECS: Record<string, Spec> = {
  butterfly: { label: '날갯짓하는 나비', ko: '우와! 내가 칠한 나비가 파닥파닥 날갯짓을 해! 우리 집에 걸어 둘게!', en: 'Look! Your butterfly is flapping!',
    rest: except(wings(1) + wings(-1)), group: 'afly',
    parts: [{ mask: only(wings(-1)), cls: 'wl' }, { mask: only(wings(1)), cls: 'wr' }, { mask: only('<rect x="374" y="182" width="52" height="282" rx="26"/><circle cx="400" cy="216" r="38"/>'), cls: '' }] },
  fish: { label: '헤엄치는 물고기', ko: '우와! 내가 칠한 물고기가 살랑살랑 헤엄쳐! 우리 집에 걸어 둘게!', en: 'Look! Your fish is swimming!',
    rest: except(FISH_BODY + FISH_TAIL), group: 'aswim',
    parts: [{ mask: only(FISH_TAIL), cls: 'atail', origin: '71% 50%' }, { mask: only(FISH_BODY), cls: '' }] },
  flowers: { label: '바람에 흔들리는 꽃', ko: '우와! 내가 칠한 꽃들이 바람에 살랑살랑 흔들려! 우리 집에 걸어 둘게!', en: 'Look! Your flowers are dancing in the wind!',
    rest: except(FLOWERS.map(flower).join('')), group: 'agarden',
    parts: FLOWERS.map((f, i) => ({ mask: only(flower(f)), cls: 'asway s' + i, origin: `${(f[0] / 800) * 100}% ${((f[1] + 60 * f[2]) / 600) * 100}%` })) },
}
export const ALIVE = new Set(Object.keys(SPECS))
/** 끝 장면에서 들려줄 말 */
export const aliveSay = (page: string): [string, string] => [SPECS[page].ko, SPECS[page].en]

export function Alive({ src, page }: { src: string; page: string }) {
  const S = SPECS[page]
  if (!S) return null
  const layer = (mask: string, cls = '', origin?: string, key?: number) => <div key={key} className={`alayer ${cls}`} style={{ backgroundImage: `url(${src})`, maskImage: mask, WebkitMaskImage: mask, transformOrigin: origin }} />
  return <div className="alive" aria-label={S.label}>
    {layer(S.rest)}
    <div className={S.group}>{S.parts.map((x, i) => layer(x.mask, x.cls, x.origin, i))}</div>
  </div>
}
