// 개발할 때만: 그림을 한눈에 본다 (#gallery, #gallery-hair …)
import { DollSvg, SKINS } from './doll/Doll'
import { HAIR, HAIR_COLORS } from './doll/hair'
import { WEAR, WearIcon } from './doll/wardrobe'
import { DECO, DecoIcon } from './doll/deco'
import { newDoll } from './core/store'
import { useRef } from 'react'
import { PAGES, PageArt } from './art/pages'
import { SHAPES } from './blocks/shapes'
import { MORE } from './blocks/more'
import { PLANTS } from './blocks/plants'
import { usePic } from './blocks/pic'
import { Light, PaperDoll, Stage3D } from './core/three'
import { KINDS, PetModel, PET_WEAR, newAct, type Pose } from './pets/PetModel'

const One = ({ kind, pose, x, z, pat = 0, wear, foam }: { kind: string; pose: Pose; x: number; z: number; pat?: number; wear?: string[]; foam?: number }) => {
  const act = useRef({ ...newAct(pose), pat })
  return <group position={[x, 0, z]} rotation-y={0.35}><PetModel kind={kind} act={act} foam={foam} wear={Object.fromEntries((wear ?? []).map((id) => [PET_WEAR[id].slot, { id, c: PET_WEAR[id].c }]))} /></group>
}
const Pets = () => <div style={{ height: '100vh' }}><Stage3D at={[0, 4.6, 9.5]} fov={40}><color attach="background" args={['#ffe9ee']} /><Light size={9} />
  <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[40, 40]} /><meshLambertMaterial color="#f7d9b8" /></mesh>
  {Object.keys(KINDS).map((k, i) => <One key={k} kind={k} pose="stand" x={-3 + i * 1.5} z={2.6} />)}
  {(['sit', 'lie', 'sleep', 'eat', 'beg', 'stretch', 'run'] as Pose[]).map((p, i) => <One key={p} kind={Object.keys(KINDS)[i % 4]} pose={p} x={-4.2 + i * 1.4} z={0.9} />)}
  {[['crown', 'ribbon', 'knit'], ['bow', 'bell', 'cape'], ['party', 'scarf', 'wings'], ['flower', 'pearl', 'tutu'], ['beanie']].map((w, i) => <One key={i} kind={Object.keys(KINDS)[i % 4]} pose="sit" pat={i === 4 ? 1 : 0} x={-3.4 + i * 1.5} z={-1} wear={w} />)}
  <One kind="choco" pose="stand" foam={1} x={4} z={2.4} /><group position={[3.6, 0, -1]}><PaperDoll d={newDoll({ hair: { id: 'twin', c: 'pink' } })} /></group></Stage3D></div>

/** 받아 온 모델 친구들의 자세표: #gallery-poses (줄마다 한 친구, 칸마다 한 자세. 맨 끝은 쓰다듬기와 옷) */
const POSES: Pose[] = ['stand', 'walk', 'sit', 'lie', 'sleep', 'eat', 'happy', 'beg', 'stretch']
const Poses = ({ only }: { only: string }) => { const kinds = Object.keys(KINDS).filter((k) => KINDS[k].glb && (!only || k === only)); return <div style={{ height: '100vh' }}><Stage3D at={only ? [0, 6.5, 10] : [0, 7, 13]} fov={only ? 44 : 40}><color attach="background" args={['#ffe9ee']} /><Light size={12} />
  <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[60, 60]} /><meshLambertMaterial color="#f7d9b8" /></mesh>
  {kinds.map((k, r) => <group key={k}>{POSES.map((p, i) => <One key={p} kind={k} pose={p} x={only ? -6 + (i % 5) * 3 : -7.2 + i * 1.6} z={only ? (i < 5 ? -2.2 : 1.6) : -4.5 + r * 1.45} />)}<One kind={k} pose="sit" pat={1} x={only ? 6 : 7.2} z={only ? 1.6 : -4.5 + r * 1.45} wear={['crown', 'scarf', 'cape']} /></group>)}</Stage3D></div> }

const Shape1 = ({ k }: { k: string }) => { const u = usePic('gal' + k, [{ k, x: 0, y: 0, z: 0, r: 0, c: SHAPES[k].c }], 190, 190); return <span title={k} style={{ display: 'inline-block', width: 196, textAlign: 'center', fontSize: 12 }}>{u && <img src={u} alt={k} />}<br />{k}</span> }

export default function Gallery() {
  const at = location.hash.slice(8), hairs = Object.keys(HAIR), hc = Object.keys(HAIR_COLORS)
  const cell = { width: 170, height: 300, display: 'inline-block' } as const
  const look = (wear: Record<string, string>, i: number) => newDoll({ skin: SKINS[i % 6], eyes: i % 3, hair: { id: hairs[i % 10], c: hc[(i * 3) % 10] }, wear: Object.fromEntries(Object.entries(wear).map(([k, id]) => [k, { id, c: WEAR[id].c }])) })
  const of = (slot: string) => Object.keys(WEAR).filter((k) => WEAR[k].slot === slot)
  return <div style={{ overflow: 'auto', height: '100%', background: '#fff6ea' }}>
    {at === '-pages' && Object.keys(PAGES).map((k) => <svg key={k} viewBox="0 0 800 600" width="296" style={{ margin: 3, background: '#fff', display: 'inline-block' }}><PageArt k={k} /></svg>)}
    {at === '-more' && Object.keys(MORE).map((k) => <Shape1 key={k} k={k} />)}{at === '-plants' && Object.keys(PLANTS).map((k) => <Shape1 key={k} k={k} />)}
    {at === '-pets' && <Pets />}{at.startsWith('-poses') && <Poses only={at.slice(7)} />}
    {at === '' && hairs.map((h, i) => <span key={h} style={cell}><DollSvg d={newDoll({ hair: { id: h, c: hc[i] }, skin: SKINS[i % 6], eyes: i % 3 })} /></span>)}
    {at === '-dress' && of('dress').map((id, i) => <span key={id} style={cell}><DollSvg d={look({ dress: id, shoes: 'flat' }, i)} /></span>)}
    {at === '-sep' && of('top').map((id, i) => <span key={id} style={cell}><DollSvg d={look({ top: id, bottom: of('bottom')[i % of('bottom').length], socks: of('socks')[i % 4], shoes: of('shoes')[i % 6] }, i)} /></span>)}
    {at === '-acc' && of('hat').map((id, i) => <span key={id} style={cell}><DollSvg d={look({ dress: 'sun', hat: id, neck: of('neck')[i % 3], ear: of('ear')[i % 3], wings: of('wings')[i % 3], hand: of('hand')[i % 4], bag: of('bag')[i % 2] }, i)} /></span>)}
    {at === '-icon' && <>{Object.keys(WEAR).map((id) => <span key={id} style={{ width: 92, height: 92, display: 'inline-block', background: '#fff', margin: 3, borderRadius: 16 }}><WearIcon id={id} /></span>)}{Object.keys(DECO).map((k) => <span key={k} style={{ width: 60, height: 60, display: 'inline-block' }}><DecoIcon k={k} /></span>)}</>}
  </div>
}
