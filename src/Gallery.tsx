// 개발할 때만: 그림을 한눈에 본다 (#gallery, #gallery-hair …)
import { DollSvg, SKINS } from './doll/Doll'
import { HAIR, HAIR_COLORS } from './doll/hair'
import { WEAR, WearIcon } from './doll/wardrobe'
import { DECO, DecoIcon } from './doll/deco'
import { newDoll } from './core/store'

export default function Gallery() {
  const at = location.hash.slice(8), hairs = Object.keys(HAIR), hc = Object.keys(HAIR_COLORS)
  const cell = { width: 170, height: 300, display: 'inline-block' } as const
  const look = (wear: Record<string, string>, i: number) => newDoll({ skin: SKINS[i % 6], eyes: i % 3, hair: { id: hairs[i % 10], c: hc[(i * 3) % 10] }, wear: Object.fromEntries(Object.entries(wear).map(([k, id]) => [k, { id, c: WEAR[id].c }])) })
  const of = (slot: string) => Object.keys(WEAR).filter((k) => WEAR[k].slot === slot)
  return <div style={{ overflow: 'auto', height: '100%', background: '#fff6ea' }}>
    {at === '' && hairs.map((h, i) => <span key={h} style={cell}><DollSvg d={newDoll({ hair: { id: h, c: hc[i] }, skin: SKINS[i % 6], eyes: i % 3 })} /></span>)}
    {at === '-dress' && of('dress').map((id, i) => <span key={id} style={cell}><DollSvg d={look({ dress: id, shoes: 'flat' }, i)} /></span>)}
    {at === '-sep' && of('top').map((id, i) => <span key={id} style={cell}><DollSvg d={look({ top: id, bottom: of('bottom')[i % of('bottom').length], socks: of('socks')[i % 4], shoes: of('shoes')[i % 6] }, i)} /></span>)}
    {at === '-acc' && of('hat').map((id, i) => <span key={id} style={cell}><DollSvg d={look({ dress: 'sun', hat: id, neck: of('neck')[i % 3], ear: of('ear')[i % 3], wings: of('wings')[i % 3], hand: of('hand')[i % 4], bag: of('bag')[i % 2] }, i)} /></span>)}
    {at === '-icon' && <>{Object.keys(WEAR).map((id) => <span key={id} style={{ width: 92, height: 92, display: 'inline-block', background: '#fff', margin: 3, borderRadius: 16 }}><WearIcon id={id} /></span>)}{Object.keys(DECO).map((k) => <span key={k} style={{ width: 60, height: 60, display: 'inline-block' }}><DecoIcon k={k} /></span>)}</>}
  </div>
}
