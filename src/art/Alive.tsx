// 다 칠한 그림이 살아 움직이는 끝 장면 (기획 v2 A02). 지금은 '나비' 밑그림: 아이가 칠한 그 색 그대로 날개를 파닥인다.
// 칠한 종이를 그림으로 떠서 날개 왼쪽·오른쪽·몸통을 밑그림 모양(마스크)대로 오려 겹친다. 날개만 가운데 선을 축으로 접혔다 펴진다.
import './alive.css'

/** 밑그림(pages.tsx 의 butterfly)과 같은 자리의 날개 바깥선. 좌표는 밑그림 800×600 */
const WING = ['M10-30C60-220 290-260 310-130 324-30 200 30 14 10Z', 'M14 20C150 10 270 70 220 180 170 270 50 200 10 70Z']
const wings = (s: 1 | -1, fill: string) => WING.map((d) => `<path transform="translate(400 290) scale(${s} 1)" d="${d}" fill="${fill}" stroke="${fill}" stroke-width="16" stroke-linejoin="round"/>`).join('')
const url = (body: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="none">${body}</svg>`)}")`
const M = {
  // 날개를 뺀 나머지(배경·꽃·더듬이): 흰 바탕에 날개 자리만 비운다
  rest: url(`<defs><mask id="m"><rect width="800" height="600" fill="#fff"/>${wings(1, '#000')}${wings(-1, '#000')}</mask></defs><rect width="800" height="600" fill="#000" mask="url(#m)"/>`),
  right: url(wings(1, '#000')),
  left: url(wings(-1, '#000')),
  body: url('<rect x="374" y="182" width="52" height="282" rx="26" fill="#000"/><circle cx="400" cy="216" r="38" fill="#000"/>'),
}
export const ALIVE = new Set(['butterfly'])

export function Alive({ src }: { src: string }) {
  const layer = (k: keyof typeof M, cls = '') => <div className={`alayer ${cls}`} style={{ backgroundImage: `url(${src})`, maskImage: M[k], WebkitMaskImage: M[k] }} />
  return <div className="alive" aria-label="날갯짓하는 나비">
    {layer('rest')}
    <div className="afly">{layer('left', 'wl')}{layer('right', 'wr')}{layer('body')}</div>
  </div>
}
