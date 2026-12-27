// 드레스 살롱: 초대장을 들고 온 손님을 꾸며서 그곳에 보내 준다.
// 그림은 public/salon 에 있고, 자리는 fit.json (tools/salon-fit.py 가 만든다). 모든 그림이 1000×1300 한 틀에 맞춰져 있다.
import Workshop from './Workshop'
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { award, edit, go, keepPhoto, takeEntry, useGame } from '../core/store'
import type { Look, Makeup, Mark } from '../core/types'
import { say, sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { Btn, CameraIcon, CheckIcon, Confetti, DragCard, Hand, NextIcon, RoomBar, UndoIcon } from '../core/ui'
import { svgImage } from '../doll/paper'
import { FITS, HAIR_FIX as FIXES, SLEEVE, armOver, armTurn, bodyOf, boxOf, hands, shoulderZones, torsoBand } from './place'
import { SCENE_BOX, Scene, Vanity, type SceneId } from './scenes'
import './sparkle.css'
import { MK, MakeupPic, MkThumb, StickerArt, drawMakeup, mkCat, mkColor, onEye, onFace, paintZone, PEN, SIZES, toRef, type MkCat } from './makeup'
const isStk = (id: string) => /^a\d\d$/.test(id) // 얼굴 스티커(그림) 카드

const SRC = import.meta.env.BASE_URL + 'salon/'
const nums = (p: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => p + String(a + i).padStart(2, '0'))

/** 손님 열 명. 이름과 처음 머리 */
export const GUESTS: { name: string; hair: string }[] = [
  { name: '소라', hair: 'h11' }, { name: '루비', hair: 'h03' }, { name: '하나', hair: 'h09' }, { name: '미미', hair: 'h02' }, { name: '나리', hair: 'h12' },
  { name: '다온', hair: 'h14' }, { name: '유나', hair: 'h16' }, { name: '리아', hair: 'h07' }, { name: '보라', hair: 'h01' }, { name: '별이', hair: 'h20' },
]

type Slot = 'd' | 'h' | 'c' | 'n' | 'e' | 'f'
const SLOTS: { k: Slot; name: [string, string]; list: string[]; icon: string }[] = [
  { k: 'd', name: ['드레스', 'Dresses'], list: nums('d', 1, 30), icon: 'd07' },
  { k: 'h', name: ['머리', 'Hair'], list: nums('h', 1, 20), icon: 'h06' },
  { k: 'c', name: ['왕관', 'Crowns'], list: nums('c', 1, 20), icon: 'c05' },
  { k: 'n', name: ['목걸이', 'Necklaces'], list: nums('n', 1, 20), icon: 'n01' },
  { k: 'e', name: ['귀걸이', 'Earrings'], list: nums('e', 1, 20), icon: 'e01' },
  { k: 'f', name: ['신발', 'Shoes'], list: nums('f', 1, 20), icon: 'f01' },
]

/** 영어 모험에서 놀러 온 날: 그날 낱말인 칸 단추가 반짝이고, 누르면 영어로 말한다 (살롱에는 모자가 없어서 hat 은 뺀다) */
const EN_TABS: Record<string, Partial<Record<Slot | 'm', string>>> = { 'en:L01D10': { d: 'A dress!', f: 'Shoes!' }, 'en:L01D05': { m: 'Colors!' }, 'en:L05D03': { c: 'A crown!', n: 'A necklace!', e: 'Earrings!' } }
/** 영어 모험 1단계 5일(green·pink·white)에서 놀러 오면 화장 도구 가운데 그 색이 반짝이고, 고르면 영어로 색 이름을 말한다 */
const EN_MK: Record<string, Record<string, string>> = { 'en:L01D05': { y1: 'Pink', y5: 'Green', g4: 'White' } }

/** 초대장 다섯 장. 그날에 어울리는 드레스가 먼저 나오지만, 무엇을 입어도 된다 */
export const EVENTS: { id: SceneId; g: number; name: [string, string]; dresses: string[]; ask: [string, string]; done: [string, string] }[] = [
  { id: 'picnic', g: 3, name: ['소풍 가는 날', 'Picnic day'], dresses: nums('d', 13, 18), ask: ['안녕! 나는 하나야. 오늘 소풍을 가. 예쁘게 꾸며 줄래?', "Hi! I'm going on a picnic!"], done: ['소풍 가기 딱 좋은 옷이야! 고마워!', 'Perfect for a picnic! Thank you!'] },
  { id: 'birthday', g: 2, name: ['생일 파티', 'Birthday party'], dresses: nums('d', 7, 12), ask: ['안녕! 나는 루비야. 오늘 내 생일 파티가 있어. 꾸며 줄래?', "It's my birthday party today!"], done: ['내 생일 파티 최고야! 다들 예쁘대!', 'Best birthday ever!'] },
  { id: 'fairy', g: 10, name: ['요정 숲 축제', 'Fairy festival'], dresses: nums('d', 19, 24), ask: ['안녕! 나는 별이야. 요정 숲에서 축제가 열려. 요정처럼 꾸며 줘!', 'Make me look like a fairy!'], done: ['반딧불이 반짝반짝, 요정들이 반겨 줘!', 'The fairies love it!'] },
  { id: 'concert', g: 5, name: ['꽃 음악회', 'Flower concert'], dresses: nums('d', 25, 30), ask: ['안녕! 나는 나리야. 오늘 무대에서 노래를 불러. 멋지게 꾸며 줄래?', "I'm singing on stage today!"], done: ['박수 소리가 들려! 무대에서 반짝반짝 빛났어!', 'Everyone is clapping!'] },
  { id: 'ball', g: 1, name: ['왕궁 무도회', 'Royal ball'], dresses: nums('d', 1, 6), ask: ['안녕! 나는 소라야. 왕궁 무도회에 초대받았어. 공주님처럼 꾸며 줘!', "I'm invited to the royal ball!"], done: ['샹들리에 아래에서 빙글빙글 춤을 춰요!', 'Dancing under the chandelier!'] },
]
const PRAISE: [string, string][] = [['와, 예쁘다!', 'So pretty!'], ['정말 잘 어울려!', 'It suits you!'], ['반짝반짝해!', 'Sparkly!'], ['마음에 쏙 들어!', 'I love it!'], ['멋져!', 'Wonderful!']]

/** 옷 공방 놀이 이름 (Workshop.tsx 의 Game) */
const SHOP = ['loom', 'bag', 'rain', 'stage']
export const fresh = (g: number): Look => ({ g, h: GUESTS[g - 1].hair })
/** 차림을 그리는 차례: 뒷머리 → 몸(덮개) → 화장(MK) → 신발 → 신발 속 발(FT) → 드레스 → 목걸이 → 머리 → 귀걸이 → 왕관 */
/** 짧은 소매 드레스: 팔을 몸에서 떼어 소매 방향으로 돌려 그린다 (긴소매는 손만 옮기므로 빼고) */
const turning = (l: Look) => !!l.d && !SLEEVE[l.d] && !!armTurn(l)
function layers(l: Look) {
  const n = String(l.g).padStart(2, '0')
  // 드레스를 입으면 어깨끈 없는 몸 + 흰 윗속옷을 피부색으로 덮는 조각
  // 맨 뒤에 뒷머리: 같은 머리를 같은 자리·크기로, 지우지 않고 몸 뒤에 깐다 (턱 뒤로 흰 틈이 보이지 않게)
  const out: string[] = [...(l.h ? ['_' + l.h] : []), ...(l.d ? ['s' + n, turning(l) ? 'AR' : 'p' + n] : ['t' + n])] // AR: 살색 덮개 + 돌린 두 팔
  if (l.d && SLEEVE[l.d] && !SLEEVE[l.d][4]) out.push('HD') // 긴소매: 손을 소매 끝으로 옮겨 그린다 (드레스 아래)
  if (l.f) out.push(l.f + 'L', l.f + 'R', 'FT') // FT: 신발 구멍 안에 발을 다시 얹는다 (신은 것처럼)
  if (l.d) out.push(l.d)
  if (l.d && SLEEVE[l.d]?.[4]) out.push('HD') // 종 모양 소매: 손은 드레스 위에
  if (armOver(l)) out.push('FA') // 아래팔과 손은 드레스 위에
  if (l.n) out.push(l.n)
  if (l.mk && Object.values(l.mk).some(Boolean)) out.push('MK') // 화장은 얼굴 위, 머리 아래
  if (l.h) out.push(l.h)
  // '귀 보이기'를 켠 머리: 몸 그림에서 오려 낸 귀(볼 옆선까지)를 머리 위에 얹는다
  if (l.h && FIXES[l.h]?.ears) out.push('q' + (l.d ? 's' : 't') + n)
  // 귀 조각은 볼 옆선까지 덮어서 그 밑의 화장을 가린다. 귀 조각 모양 안에만 화장을 한 번 더 얹는다 (볼터치가 귀 앞에서 뚝 끊기지 않게)
  if (l.h && FIXES[l.h]?.ears && out.includes('MK')) out.push('MQ')
  if (l.e) out.push(l.e + 'L', l.e + 'R')
  if (l.mk?.p?.some((m) => 'gsa'.includes(m.c[0]))) out.push('MK2') // 반짝이·스티커는 머리카락 위에도 보이게 맨 위
  if (l.c) out.push(l.c)
  return out
}
const Pic = ({ k, l }: { k: string; l?: Look }) => { const [x, y, w, h] = boxOf(k, l); return <image href={SRC + k + '.webp'} x={x} y={y} width={w} height={h} preserveAspectRatio={k[0] === 'h' || k[0] === 'd' ? 'none' : undefined} /> } // 드레스는 어깨 폭만큼 옆으로 늘린다 (맞추기 화면·사진과 같게)
/** 머리 지우기 두 겹 (tools/salon-face.py, tools/hair.html):
 * 손님 턱선 mt01 등(몸마다 자기 얼굴·턱·목) → 머리마다 되살림 kNN(흰 칠) → 머리마다 더 지움 xNN(검은 칠). 검게 남은 만큼 머리를 빼고 그린다 */
const PART = (p: string, h: string) => SRC + p + h.slice(1) + '.png'
const guestM = (l: Look) => 'm' + bodyOf(l)
function HairPic({ h, l }: { h: string; l: Look }) {
  const id = 'cut' + useId().replace(/:/g, ''), [x, y, w, hh] = boxOf(h, l), m = guestM(l), [mx, my, mw, mh] = FITS[m]
  const at = { x, y, width: w, height: hh, preserveAspectRatio: 'none' }
  return <>
    <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1000} height={1300}>
      <rect width={1000} height={1300} fill="white" />
      <image href={SRC + m + '.webp'} x={mx} y={my} width={mw} height={mh} />
      <image href={PART('k', h)} {...at} />
      <image href={PART('x', h)} {...at} />
    </mask>
    <image href={SRC + h + '.webp'} {...at} mask={`url(#${id})`} />
  </>
}
/** 사진용: 머리를 지울 정도를 한 캔버스에 모은다 (턱선 → 되살림은 빼고 → 더 지움) */
async function cutCanvas(h: string, l: Look, W: number, H: number, k: number, box: number[]) {
  const load = async (src: string) => { const im = new Image(); im.src = src; try { await im.decode(); return im } catch { return null } }
  const m = guestM(l), [mx, my, mw, mh] = FITS[m], [x, y, w, hh] = box
  const c = document.createElement('canvas'); c.width = W; c.height = H; const cg = c.getContext('2d')!
  const gm = await load(SRC + m + '.webp'), kp = await load(PART('k', h)), xp = await load(PART('x', h))
  if (gm) cg.drawImage(gm, mx * k, my * k, mw * k, mh * k)
  if (kp) { cg.globalCompositeOperation = 'destination-out'; cg.drawImage(kp, x * k, y * k, w * k, hh * k) }
  if (xp) { cg.globalCompositeOperation = 'source-over'; cg.drawImage(xp, x * k, y * k, w * k, hh * k) }
  return c
}
/** 신발을 신으면: 몸 그림에서 신발 자리(신발 위 끝부터 아래)를 지우고, 신발을 그린 뒤 신발 구멍 가리개(u…, tools/salon-shoes.py) 안에만 발을 다시 얹는다.
 * 그래야 발이 신발 밖으로 삐져나오지 않고, 다리가 신발 속으로 들어간 것처럼 보인다 */
const bodyKey = (l: Look) => (l.d ? 's' : 't') + String(l.g).padStart(2, '0')
const shoeHide = (l: Look) => !l.f ? [] : ['L', 'R'].map((s) => { const [x, y, w] = boxOf(l.f + s, l); return [x - 25, y + 2, w + 50, 1300 - y] }) // 2 만큼 겹쳐서 이음매 선이 안 보이게
const FULL = { maskUnits: 'userSpaceOnUse' as const, x: 0, y: 0, width: 1000, height: 1300 }
/** 팔 가리개 그림 (ws… 팔, vs… 팔을 돌릴 때 몸통에서 지울 곳): 검은 그림이라 밝기 가리개에 얹으면 그 자리가 지워진다.
 * rs… 는 같은 자리의 팔 안쪽 채움(살색): 돌린 팔 아래에 깔아 겨드랑이 위의 잘린 선을 메운다 */
const ArmMask = ({ p, bk }: { p: string; bk: string }) => { const [x, y, w, h] = FITS['w' + bk]; return <image href={SRC + p + bk + '.webp'} x={x} y={y} width={w} height={h} /> }
/** 드레스가 덮은 곳만 남기는 가리개: 팔을 돌릴 때의 어깨 바깥쪽 + (band) 몸통 띠. arms = 몸 그림에 팔이 붙어 있으면 팔은 남긴다 */
function CoverMask({ id, l, band, arms }: { id: string; l: Look; band?: boolean; arms?: boolean }) {
  const z = [...shoulderZones(l), ...(band ? [torsoBand(l)] : [])], [x, y, w, h] = boxOf(l.d!, l)
  return <>
    <filter id={id + 'w'} x="0" y="0" width="1" height="1"><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" /></filter>
    <clipPath id={id + 'c'}>{z.map(([a, b, c, d], i) => <rect key={i} x={a} y={b} width={c} height={d} />)}</clipPath>
    <mask id={id} {...FULL}>
      <rect width="1000" height="1300" fill="#fff" />
      {z.map(([a, b, c, d], i) => <rect key={i} x={a} y={b} width={c} height={d} fill="#000" />)}
      <g clipPath={`url(#${id}c)`}><image href={SRC + l.d + '.webp'} x={x} y={y} width={w} height={h} preserveAspectRatio="none" filter={`url(#${id}w)`} />{arms && <g filter={`url(#${id}w)`}><ArmMask p="w" bk={bodyKey(l)} /></g>}</g>
    </mask>
  </>
}
function BodyPic({ k, l }: { k: string; l: Look }) {
  const id = 'bd' + useId().replace(/:/g, '')
  const long = !!l.d && !!SLEEVE[l.d], turn = turning(l)
  if ((!l.f && !l.d) || k !== bodyKey(l)) return <Pic k={k} l={l} />
  const [x, y, w, h] = boxOf(k, l)
  const pic = <image href={SRC + k + '.webp'} x={x} y={y} width={w} height={h} mask={`url(#${id})`} />
  return <>
    <mask id={id} {...FULL}><rect width="1000" height="1300" fill="#fff" />{shoeHide(l).map(([a, b, c, d], i) => <rect key={i} x={a} y={b} width={c} height={d} fill="#000" />)}{long && <ArmMask p="w" bk={k} />}{(long || turn) && <ArmMask p="v" bk={k} />}</mask>
    {l.d ? <g mask={`url(#${id}z)`}><CoverMask id={id + 'z'} l={l} band arms={!long && !turn} />{pic}</g> : pic}
  </>
}
/** 살색 덮개 (팔을 돌리지 않을 때): 몸통과 같이 드레스가 덮은 곳만 */
function PatchPic({ k, l }: { k: string; l: Look }) {
  const id = 'pt' + useId().replace(/:/g, '')
  return <g mask={`url(#${id})`}><CoverMask id={id} l={l} band /><Pic k={k} l={l} /></g>
}
/** 살색 덮개 + 돌린 두 팔 (드레스 아래). 팔 = 몸 그림에서 팔 가리개 자리만, 어깨 축을 붙잡고 돌린다 */
function ArmPic({ l }: { l: Look }) {
  const id = 'ar' + useId().replace(/:/g, ''), bk = bodyKey(l), [x, y, w, h] = boxOf(bk, l), pk = 'p' + bk.slice(1), [px, py, pw, ph] = boxOf(pk, l)
  return <>
    <mask id={id + 'v'} {...FULL}><rect width="1000" height="1300" fill="#fff" /><ArmMask p="v" bk={bk} /></mask>
    <mask id={id + 'w'} {...FULL} style={{ maskType: 'alpha' }}><ArmMask p="w" bk={bk} /></mask>
    <g mask={`url(#${id}t)`}><CoverMask id={id + 't'} l={l} band /><image href={SRC + pk + '.webp'} x={px} y={py} width={pw} height={ph} mask={`url(#${id}v)`} /></g>
    <g mask={`url(#${id}z)`}>
      <CoverMask id={id + 'z'} l={l} />
      {armTurn(l)!.map(([cx, cy, deg], i) => <g key={i} transform={`rotate(${deg} ${cx} ${cy})`}>
        <clipPath id={id + i}><rect x={i * 500} y="0" width="500" height="1300" /></clipPath>
        <g clipPath={`url(#${id + i})`}><ArmMask p="r" bk={bk} /><image href={SRC + bk + '.webp'} x={x} y={y} width={w} height={h} mask={`url(#${id}w)`} /></g>
      </g>)}
    </g>
  </>
}
/** 아래팔과 손을 드레스 위에: 몸 그림에서 팔 가리개 자리 중 팔꿈치 아래만 (위쪽은 부드럽게 사라진다), 팔을 돌렸으면 같이 돌린다 */
function ForearmPic({ l }: { l: Look }) {
  const id = 'fa' + useId().replace(/:/g, ''), bk = bodyKey(l), [x, y, w, h] = boxOf(bk, l)
  return <>
    <mask id={id + 'w'} {...FULL} style={{ maskType: 'alpha' }}><ArmMask p="w" bk={bk} /></mask>
    {armOver(l)!.map(([cx, cy, deg, cut], i) => <g key={i} transform={`rotate(${deg} ${cx} ${cy})`}>
      <linearGradient id={id + 'g' + i} gradientUnits="userSpaceOnUse" x1="0" y1={cut - 12} x2="0" y2={cut + 12}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
      <mask id={id + i} {...FULL}><rect x={i * 500} y="0" width="500" height="1300" fill={`url(#${id + 'g' + i})`} /></mask>
      <g mask={`url(#${id + i})`}><image href={SRC + bk + '.webp'} x={x} y={y} width={w} height={h} mask={`url(#${id}w)`} /></g>
    </g>)}
  </>
}
/** 사진용: 아래팔과 손 */
async function forearmCanvas(l: Look, W: number, H: number, k: number) {
  const load = async (src: string) => { const im = new Image(); im.src = src; try { await im.decode(); return im } catch { return null } }
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')!] as const }
  const bk = bodyKey(l), [x, y, w, h] = boxOf(bk, l), [ax, ay, aw, ah] = FITS['w' + bk], im = await load(SRC + bk + '.webp'), wm = await load(SRC + 'w' + bk + '.webp'), [o, og] = mk()
  if (im && wm) armOver(l)!.forEach(([cx, cy, deg, cut], i) => {
    const [c, cg] = mk()
    cg.drawImage(wm, ax * k, ay * k, aw * k, ah * k); cg.globalCompositeOperation = 'source-in'; cg.drawImage(im, x * k, y * k, w * k, h * k)
    const gr = cg.createLinearGradient(0, (cut - 12) * k, 0, (cut + 12) * k); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000')
    cg.globalCompositeOperation = 'destination-in'; cg.fillStyle = gr; cg.fillRect(i * 500 * k, 0, 500 * k, H)
    og.save(); og.translate(cx * k, cy * k); og.rotate(deg * Math.PI / 180); og.translate(-cx * k, -cy * k); og.drawImage(c, 0, 0); og.restore()
  })
  return o
}
const loadPic = async (src: string) => { const im = new Image(); im.src = src; try { await im.decode(); return im } catch { return null } }
/** 사진용: 드레스가 덮지 않은 곳을 지운다 (CoverMask 와 같게) */
async function coverCut(og: CanvasRenderingContext2D, l: Look, W: number, H: number, k: number, band: boolean, arms = false) {
  const z = document.createElement('canvas'); z.width = W; z.height = H; const zg = z.getContext('2d')!, [dx, dy, dw, dh] = boxOf(l.d!, l), bk = bodyKey(l)
  for (const [a, b, c, e] of [...shoulderZones(l), ...(band ? [torsoBand(l)] : [])]) zg.fillRect(a * k, b * k, c * k, e * k)
  const d = await loadPic(SRC + l.d + '.webp'), wm = arms ? await loadPic(SRC + 'w' + bk + '.webp') : null, a = FITS['w' + bk]
  zg.globalCompositeOperation = 'destination-out'
  if (d) zg.drawImage(d, dx * k, dy * k, dw * k, dh * k)
  if (wm) zg.drawImage(wm, a[0] * k, a[1] * k, a[2] * k, a[3] * k)
  og.save(); og.globalCompositeOperation = 'destination-out'; og.drawImage(z, 0, 0); og.restore()
}
/** 사진용: 팔을 돌려 그릴 때의 몸통(body) 또는 살색 덮개 + 두 팔(AR) */
async function turnCanvas(l: Look, W: number, H: number, k: number, part: 'body' | 'AR') {
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')!] as const }
  const bk = bodyKey(l), t = armTurn(l)!, [x, y, w, h] = boxOf(bk, l), [ax, ay, aw, ah] = FITS['w' + bk]
  const im = await loadPic(SRC + bk + '.webp'), v = await loadPic(SRC + 'v' + bk + '.webp'), [o, og] = mk()
  const cut = () => { if (v) { og.globalCompositeOperation = 'destination-out'; og.drawImage(v, ax * k, ay * k, aw * k, ah * k); og.globalCompositeOperation = 'source-over' } }
  if (part === 'body') {
    if (im) og.drawImage(im, x * k, y * k, w * k, h * k)
    for (const [a, b, c, d] of shoeHide(l)) og.clearRect(a * k, b * k, c * k, d * k)
    cut(); await coverCut(og, l, W, H, k, true)
  } else {
    const pk = 'p' + bk.slice(1), p = await loadPic(SRC + pk + '.webp'), [px, py, pw, ph] = boxOf(pk, l), wm = await loadPic(SRC + 'w' + bk + '.webp'), rf = await loadPic(SRC + 'r' + bk + '.webp')
    if (p) { og.drawImage(p, px * k, py * k, pw * k, ph * k); cut(); await coverCut(og, l, W, H, k, true) }
    const [ar, ag] = mk()
    for (let i = 0; i < 2 && im && wm; i++) {
      const [c, cg] = mk()
      cg.drawImage(wm, ax * k, ay * k, aw * k, ah * k); cg.globalCompositeOperation = 'source-in'; cg.drawImage(im, x * k, y * k, w * k, h * k)
      if (rf) { cg.globalCompositeOperation = 'destination-over'; cg.drawImage(rf, ax * k, ay * k, aw * k, ah * k) }
      cg.clearRect(i ? 0 : 500 * k, 0, 500 * k, H)
      ag.save(); ag.translate(t[i][0] * k, t[i][1] * k); ag.rotate(t[i][2] * Math.PI / 180); ag.translate(-t[i][0] * k, -t[i][1] * k); ag.drawImage(c, 0, 0); ag.restore()
    }
    await coverCut(ag, l, W, H, k, false); og.drawImage(ar, 0, 0)
  }
  return o
}
function HandPic({ l }: { l: Look }) {
  const id = 'hd' + useId().replace(/:/g, ''), k = bodyKey(l), [x, y, w, h] = boxOf(k, l), over = !!SLEEVE[l.d!][4]
  return <>
    <mask id={id + 'w'} {...FULL} style={{ maskType: 'alpha' }}><ArmMask p="w" bk={k} /></mask>
    {hands(l).map(([cx, cy, cw, ch, dx, dy], i) => <g key={i} transform={`translate(${dx} ${dy})`}>
      <linearGradient id={id + 'g' + i} gradientUnits="userSpaceOnUse" x1="0" y1={cy + 6} x2="0" y2={cy + 22}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
      <mask id={id + i} {...FULL}><rect x={cx} y={cy} width={cw} height={ch} fill={over ? `url(#${id + 'g' + i})` : '#fff'} /></mask>
      <g mask={`url(#${id + i})`}><image href={SRC + k + '.webp'} x={x} y={y} width={w} height={h} mask={`url(#${id}w)`} /></g>
    </g>)}
  </>
}
function FootPic({ l }: { l: Look }) {
  const id = 'ft' + useId().replace(/:/g, ''), k = bodyKey(l), [x, y, w, h] = boxOf(k, l)
  return <>
    <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1300">{['L', 'R'].map((s) => { const [a, b, c, d] = boxOf(l.f + s, l); return <image key={s} href={SRC + 'u' + l.f + s + '.webp'} x={a} y={b} width={c} height={d} preserveAspectRatio="none" /> })}</mask>
    <image href={SRC + k + '.webp'} x={x} y={y} width={w} height={h} mask={`url(#${id})`} />
  </>
}
const earKey = (l: Look) => 'q' + (l.d ? 's' : 't') + String(l.g).padStart(2, '0')
function EarMakeup({ l }: { l: Look }) {
  const id = 'eq' + useId().replace(/:/g, ''), q = earKey(l), [x, y, w, h] = boxOf(q, l)
  // 귀 조각을 바탕으로 깔고 그 위에 화장을 섞는다 (곱하기가 살결과 섞이게). 밖으로는 귀 조각 모양만큼만 보인다
  return <>
    <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h} style={{ maskType: 'alpha' }}><image href={SRC + q + '.webp'} x={x} y={y} width={w} height={h} /></mask>
    <g mask={`url(#${id})`}><Pic k={q} l={l} /><MakeupPic l={l} /></g>
  </>
}
export const Figure = ({ look }: { look: Look }) => <>{layers(look).map((k) => k === 'MQ' ? <EarMakeup key={k} l={look} /> : k === 'FT' ? <FootPic key={k} l={look} /> : k === 'HD' ? <HandPic key={k} l={look} /> : k === 'AR' ? <ArmPic key={k} l={look} /> : k === 'FA' ? <ForearmPic key={k} l={look} /> : 'st'.includes(k[0]) ? <BodyPic key={k} k={k} l={look} /> : k[0] === 'p' ? <PatchPic key={k} k={k} l={look} /> : k === 'MK' || k === 'MK2' ? <MakeupPic key={k} l={look} top={k === 'MK2'} /> : k[0] === 'h' ? <HairPic key={k} h={k} l={look} /> : <Pic key={k} k={k[0] === '_' ? k.slice(1) : k} l={look} />)}</>

/** 판 위에서 볼 곳: 머리를 꾸밀 때는 얼굴로 다가간다 */
const FOCUS: Record<Slot | 'all' | 'm', [number, number, number, number]> = { all: [60, 20, 880, 1270], d: [60, 20, 880, 1270], f: [60, 20, 880, 1270], h: [230, 0, 540, 700], m: [310, 70, 380, 420], c: [230, 0, 540, 640], e: [250, 60, 500, 600], n: [210, 120, 580, 760] }
function focus(r: [number, number, number, number]) {
  const [x, y, w, h] = r, s = Math.min(1000 / w, 1300 / h), tx = (1000 - w * s) / 2 - x * s, ty = (1300 - h * s) / 2 - y * s
  return `translate(${tx}px, ${ty}px) scale(${s})`
}

/** 화장할 때: 얼굴이 둥근 금테 거울 안에 비친다. 거울 자리(손님 틀 1000×1300 기준)와, 얼굴을 그 안에 맞추는 값 */
const GLASS = { cx: 500, cy: 390, rx: 430, ry: 470 }
const MIRROR_AT = 'translate(-750px, -280px) scale(2.5)'
const Mirror = () => <g>
  <defs><clipPath id="mkglass"><ellipse {...GLASS} /></clipPath>
    <linearGradient id="mkgold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fbe7ad" /><stop offset=".5" stopColor="#e6b85c" /><stop offset="1" stopColor="#f8dc98" /></linearGradient>
    <linearGradient id="mkair" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d3e6f9" /><stop offset="1" stopColor="#eef6fd" /></linearGradient></defs>
  <ellipse cx={GLASS.cx} cy={GLASS.cy + 10} rx={GLASS.rx + 40} ry={GLASS.ry + 40} fill="#d9a04a" opacity=".25" />
  <ellipse cx={GLASS.cx} cy={GLASS.cy} rx={GLASS.rx + 36} ry={GLASS.ry + 36} fill="url(#mkgold)" />
  <ellipse cx={GLASS.cx} cy={GLASS.cy} rx={GLASS.rx + 12} ry={GLASS.ry + 12} fill="#fff3cf" />
  <ellipse {...GLASS} fill="url(#mkair)" />
  <path d="M190 190 330 30M250 250 300 190" stroke="#fff" strokeWidth="26" strokeLinecap="round" opacity=".6" />
</g>

export default function Salon() {
  const s = useGame((g) => g.s), arg = useGame((g) => g.arg)
  // 'book' 초대장 고르기, 'dress' 꾸미기, 'go' 그곳에 가기
  // 영어 모험 1단계 10일(hat·shoe·dress)에서 놀러 오면 초대장을 건너뛰고 바로 마음대로 꾸미기 (EN_TABS)
  // 집의 놀이 묶음에서 고른 놀이(entry): 'dress' 마음대로 꾸미기, 초대장 id 그 손님 꾸미기, 공방 놀이 id 는 그 공방 놀이. 모르는 값이면 초대장부터
  const [entry] = useState(() => useGame.getState().entry); useEffect(() => { takeEntry() }, [])
  const [at, setAt] = useState<{ v: 'book' | 'dress' | 'go' | 'shop'; ev: string }>(() => (arg && EN_TABS[arg] ? { v: 'dress', ev: '' }
    : entry === 'dress' ? { v: 'dress', ev: '' } : EVENTS.some((e) => e.id === entry) ? { v: 'dress', ev: entry! } : entry && SHOP.includes(entry) ? { v: 'shop', ev: '' } : { v: 'book', ev: arg ?? '' }))
  const event = EVENTS.find((e) => e.id === at.ev)
  useEffect(() => { if (at.v === 'book') say('드레스 살롱에 손님들이 초대장을 들고 왔어! 누구를 꾸며 줄까?', 'Guests are here with invitations!') }, [at.v])
  if (at.v === 'shop') return <Workshop first={entry && SHOP.includes(entry) ? entry : undefined} back={() => { sfx.pop(); setAt({ v: 'book', ev: '' }) }} />
  if (at.v === 'book') return <Book open={(ev) => setAt({ v: 'dress', ev })} shop={() => setAt({ v: 'shop', ev: '' })} />
  const key = event ? event.id : 'free'
  const look = s.salon.looks[key] ?? fresh(event ? event.g : 1)
  if (at.v === 'go' && event) return <Outing event={event} look={look} back={() => setAt({ v: 'book', ev: '' })} />
  return <Dress ev={event} look={look} save={(l) => edit((g) => { g.salon = { ...g.salon, looks: { ...g.salon.looks, [key]: l } } })}
    back={() => setAt({ v: 'book', ev: '' })} done={() => { setAt({ v: 'go', ev: at.ev }) }} />
}

// ---------------------------------------------------------------- 초대장 고르기
function Book({ open, shop }: { open: (ev: string) => void; shop: () => void }) {
  const s = useGame((g) => g.s)
  return <div className="room full salon">
    <div className="stage"><svg className="scene" viewBox={SCENE_BOX} preserveAspectRatio="xMidYMax slice"><Scene k="salon" /></svg></div>
    <RoomBar back={() => go('home')}><Btn label="인형 꾸미기" onTap={() => { sfx.pop(); go('fashion') }}><DollIcon /></Btn><Btn label="옷 공방 놀이" onTap={() => { sfx.pop(); shop() }}><WorkshopIcon /></Btn></RoomBar>
    <div className="invites">
      {EVENTS.map((e) => { const l = s.salon.looks[e.id] ?? fresh(e.g), star = s.salon.stars.includes(e.id)
        return <button key={e.id} className={`card invite ${star ? 'done' : ''}`} aria-label={e.name[0]} onClick={() => { sfx.pop(); say(`${e.name[0]} 초대장이야!`, e.name[1]); open(e.id) }}>
          <svg viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMid slice"><Scene k={e.id} /><g transform="translate(500 1262) scale(1.2) translate(-500 -1262)"><Figure look={l} /></g></svg>
          {star && <span className="stamp"><svg viewBox="-20 -20 40 40"><path d="M0-16 4.700-6.500 15-5 7.500 2.300 9.300 12.700 0 7.800-9.300 12.700-7.500 2.300-15-5-4.700-6.500Z" fill="#ffd56b" stroke="#fff" strokeWidth="2.500" strokeLinejoin="round" /></svg></span>}
        </button> })}
      <button className="card invite free" aria-label="내 마음대로" onClick={() => { sfx.pop(); say('내 마음대로 꾸며 보자!', "Let's dress up!"); open('') }}>
        <svg viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMid slice"><Scene k="salon" /><g transform="translate(500 1262) scale(1.2) translate(-500 -1262)"><Figure look={s.salon.looks.free ?? fresh(1)} /></g></svg>
      </button>
    </div>
  </div>
}

// ---------------------------------------------------------------- 꾸미기
function Dress({ ev, look, save, back, done }: { ev?: (typeof EVENTS)[number]; look: Look; save: (l: Look) => void; back: () => void; done: () => void }) {
  const [slot, setSlot] = useState<Slot | 'g' | 'm'>('d'), [hop, setHop] = useState(0), [spark, setSpark] = useState<{ n: number; at: Slot | 'g' | 'm' }>({ n: 0, at: 'd' })
  const said = useRef(false)
  useEffect(() => { if (!said.current) { said.current = true; if (ev) say(...ev.ask); else say('누구를 꾸며 줄까? 친구를 골라 봐!', 'Pick a friend!') } }, [ev])
  const def = SLOTS.find((x) => x.k === slot)
  const list = useMemo(() => def ? (def.k === 'd' && ev ? [...ev.dresses, ...def.list.filter((d) => !ev.dresses.includes(d))] : def.list) : [], [def, ev])
  const wear = (k: Slot, id: string, drop = false) => {
    const on = !drop && look[k] === id && k !== 'h'
    save({ ...look, [k]: on ? undefined : id })
    sfx.wear(); setHop((n) => n + 1); setSpark((x) => ({ n: x.n + 1, at: k }))
    if (!on) say(...PRAISE[(hop + id.charCodeAt(2)) % PRAISE.length])
  }
  // 끌어다 놓기: 칸을 끌어서 그것이 갈 자리(머리는 머리, 목걸이는 목, 신발은 발 …)에서 손을 떼야 입는다.
  // 끄는 동안에는 손끝에 그림만 따라오고 모습은 바뀌지 않는다. 끌기 시작하면 놓을 자리가 분홍 점선으로 깜빡이고,
  // 다른 곳에 놓으면 어디에 놓을지 다시 알려 준다. 자리는 작은 손가락에 맞게 둘레로 넉넉히(60칸) 넓혀 본다
  const zoom = useRef<SVGGElement>(null)
  const [hover, setHover] = useState<{ id: string; x: number; y: number; in: boolean } | null>(null)
  const [aim, setAim] = useState<{ n: number; box: number[] } | null>(null)
  const toFig = (e: { clientX: number; clientY: number }) => {
    const m = zoom.current?.getScreenCTM(); if (!m) return null
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [q.x, q.y]
  }
  const inZone = (id: string, e: { clientX: number; clientY: number }) => {
    const q = toFig(e), [x, y, w, h] = zoneOf(id, look), m = 60
    return !!q && q[0] > x - m && q[0] < x + w + m && q[1] > y - m && q[1] < y + h + m
  }
  const over = (id: string, e: { clientX: number; clientY: number } | null) => {
    if (!e) return setHover(null)
    // 끄는 동안에는 손끝에 그림만 따라온다. 입혀지는 것은 제자리에서 손을 뗄 때다 (들고 지나가기만 해도 바뀌면 아이가 고른 느낌이 없다)
    if (!hover) setAim((a) => ({ n: (a?.n ?? 0) + 1, box: zoneOf(id, look) }))
    setHover({ id, x: e.clientX, y: e.clientY, in: false })
  }
  const drop = (id: string, e: { clientX: number; clientY: number }) => {
    setHover(null)
    if (!inZone(id, e)) { hint(id); return }
    wear(id[0] as Slot, id, true)
  }
  const hint = (id: string) => {
    const [ko, en] = PLACE[zoneKey(id)]
    sfx.tap(); say(`끌어서 ${ko}에 놓아 봐!`, `Drag it to the ${en}!`); setAim((a) => ({ n: (a?.n ?? 0) + 1, box: zoneOf(id, look) }))
  }
  // 시험용(개발 때만): 그것을 놓을 자리의 화면 좌표
  if (import.meta.env.DEV) (window as unknown as { salonZone: unknown }).salonZone = (id: string) => {
    const m = zoom.current?.getScreenCTM(), [x, y, w, h] = id === 'x' || MK.some((c) => c.list.some(([k]) => k === id)) ? paintZone(catOf(id), look) : zoneOf(id, look); if (!m) return null
    const q = new DOMPoint(x + w / 2, y + h / 2).matrixTransform(m); return [q.x, q.y, w * m.a, h * m.d] // 가운데 x, y, 폭, 높이 (화면)
  }
  useEffect(() => { if (!aim) return; const t = setTimeout(() => setAim(null), 2200); return () => clearTimeout(t) }, [aim])
  // 톡 누르기: 입고 있는 것이면 벗고, 아니면 놓을 자리를 알려 준다
  const tapCard = (id: string) => {
    if (look[id[0] as Slot] === id && id[0] !== 'h') wear(id[0] as Slot, id); else hint(id)
  }
  const artOf = (id: string) => isStk(id) ? <MkThumb id={id} /> : <Thumb k={id} pair={id[0] === 'e' || id[0] === 'f'} />

  // 화장: 도구를 고르고 얼굴에 직접 한다. 입술·눈은 손가락으로 칠하고(가리개 밖은 안 묻는다), 볼터치는 톡톡(꾹 누르면 더 진하게),
  // 반짝이는 꾹 누르면 뿌려지고, 스티커는 톡 붙이고, 지우개는 문질러 지운다. 손을 뗄 때 저장한다
  const [tool, setTool] = useState<string | null>(null)
  // 화장 도구(아래 줄에서 고른 것)와, 도구마다 마지막에 쓴 색
  const [mcat, setMcat] = useState<MkCat | 'x' | null>(null), lastC = useRef<Record<string, string>>({})
  const [live, setLive] = useState<Mark | null>(null)
  const cur = useRef<{ m: Mark; q: number[]; t: number; timer: number; said?: boolean; mv?: number; o?: number[]; was?: Makeup } | null>(null), lookRef = useRef(look); lookRef.current = look
  const catOf = (t: string) => (t === 'x' ? 'x' : mkCat(t).cat) as MkCat | 'x'
  // 붓 크기 (작게·보통·크게, 입술·눈·볼·반짝이)와 되돌리기 (한 번 칠한 것·붙인 것·옮긴 것·지운 것 단위로 20번까지)
  const [size, setSize] = useState(1), hist = useRef<(Makeup | undefined)[]>([]), [, setHistN] = useState(0)
  const remember = (mk: Makeup | undefined) => { hist.current = [...hist.current.slice(-19), mk]; setHistN(hist.current.length) }
  const undoMk = () => { if (!hist.current.length) return; const mk = hist.current.pop(); setHistN(hist.current.length); save({ ...lookRef.current, mk }); sfx.pop() }
  const sizeUp = () => { const n = (size + 1) % 3; setSize(n); sfx.pop(); say(...([['작은 붓!', 'Small brush!'], ['보통 붓!', 'Medium brush!'], ['큰 붓!', 'Big brush!']] as [string, string][])[n]) }
  // 손끝에 가려지지 않게: 손가락으로 칠할 때는 손끝보다 조금 위(TIP 화면 px)에 칠해지고, 따라오는 도구도 그 자리에 있다
  const at = (e: PointerEvent) => (e.pointerType === 'touch' && tool && 'lbygx'.includes(catOf(tool)) ? { clientX: e.clientX, clientY: e.clientY - TIP } : e)
  const inPaint = (t: string, q: number[]) => { const [x, y, w, h] = paintZone(catOf(t), lookRef.current); if (!(q[0] > x && q[0] < x + w && q[1] > y && q[1] < y + h)) return false
    const c = catOf(t); return c === 'l' || c === 'y' || c === 'x' || onFace(lookRef.current, q[0], q[1], c === 'a' || c === 's' ? PEN.a * 0.4 : 0) } // 볼터치·반짝이·스티커는 얼굴 안에만
  const enMk = EN_MK[useGame((g) => g.arg) ?? ''], [mkUsed, setMkUsed] = useState<string[]>([])
  const pickTool = (t: string) => {
    setTool(t); sfx.pop(); const c = catOf(t); lastC.current[c] = t
    const en = enMk?.[t]
    if (en) {
      const all = enMk!, u = mkUsed.includes(t) ? mkUsed : [...mkUsed, t]; setMkUsed(u)
      sayEn(u.length === Object.keys(all).length && !mkUsed.includes(t) ? `${Object.values(all).slice(0, -1).join(', ')}, and ${Object.values(all).slice(-1)[0]}! Beautiful!` : en + '!')
      setAim((a) => ({ n: (a?.n ?? 0) + 1, box: paintZone(c, lookRef.current) })); return
    }
    say(...({ l: ['입술을 손가락으로 칠해 봐!', 'Paint the lips!'], y: ['눈 위를 손가락으로 칠해 봐!', 'Paint above the eyes!'], b: ['볼을 톡톡 두드려 봐!', 'Tap tap the cheeks!'], g: ['꾹 누르고 있으면 반짝이가 뿌려져!', 'Hold to sprinkle glitter!'], s: ['붙이고 싶은 곳을 톡 눌러 봐!', 'Tap where you want the sticker!'], a: ['끌어서 얼굴에 붙여 봐!', 'Put it on the face!'], x: ['지우고 싶은 곳을 문질러 봐!', 'Rub to wipe it off!'] } as Record<string, [string, string]>)[c])
    setAim((a) => ({ n: (a?.n ?? 0) + 1, box: paintZone(c, lookRef.current) }))
  }
  // 도구를 누르면 그 도구를 든다: 색이 있는 도구는 마지막에 쓴 색(처음이면 첫 색)으로, 스티커 상자는 스티커 줄을 편다
  const openTool = (c: MkCat | 'x') => {
    setMcat(c)
    if (c === 'a') { setTool(null); sfx.pop(); say('붙이고 싶은 스티커를 골라 봐!', 'Pick a sticker!'); return }
    const want = enMk && Object.keys(enMk).find((k) => k[0] === c && !mkUsed.includes(k)) // 영어 색이 있는 도구는 그 색부터 든다
    pickTool(c === 'x' ? 'x' : want ?? lastC.current[c] ?? MK.find((m) => m.cat === c)!.list[0][0])
  }
  const addPt = (q: number[]) => { const c = cur.current!, [x, y] = toRef(lookRef.current, q[0], q[1]); c.m.p.push(Math.round(x * 2) / 2, Math.round(y * 2) / 2) }
  const spray = (q: number[]) => { for (let i = 0; i < 2; i++) { const a = Math.random() * Math.PI * 2, r = Math.random() * 34 * (cur.current?.m.w ?? 1); const x = q[0] + Math.cos(a) * r, y = q[1] + Math.sin(a) * r; if (onFace(lookRef.current, x, y, 3) && !onEye(lookRef.current, x, y)) addPt([x, y]) } }
  const erase = (q: number[]) => {
    const l = lookRef.current, mk = l.mk; if (!mk) return
    const [x, y] = toRef(l, q[0], q[1]), near = (m: Mark) => { const r = 'sa'.includes(m.c[0]) ? 20 : 12; for (let i = 0; i < m.p.length; i += 2) if (Math.hypot(m.p[i] - x, m.p[i + 1] - y) < r) return true; return false }
    const p = (mk.p ?? []).filter((m) => !near(m)), old = { ...mk } as Record<string, unknown>
    for (const c of ['l', 'y', 'b', 's'] as const) if (mk[c]) { const [zx, zy, zw, zh] = paintZone(c, l); if (q[0] > zx && q[0] < zx + zw && q[1] > zy && q[1] < zy + zh) delete old[c] }
    if (p.length !== (mk.p ?? []).length || Object.keys(old).length !== Object.keys(mk).length) { save({ ...l, mk: { ...(old as typeof mk), p } }); sfx.rub() }
  }
  // 스티커: 카드를 끌어서 얼굴에 놓으면 붙고, 붙인 스티커는 손가락으로 끌어서 옮긴다
  const [moving, setMoving] = useState<number | null>(null)
  const hitStk = (q: number[]) => {
    const l = lookRef.current, a = l.mk?.p ?? [], [x, y] = toRef(l, q[0], q[1])
    for (let i = a.length - 1; i >= 0; i--) if ('sa'.includes(a[i].c[0]) && Math.hypot(a[i].p[0] - x, a[i].p[1] - y) < PEN.a * 0.75) return i
    return -1
  }
  const overStk = (id: string, e: { clientX: number; clientY: number } | null) => {
    if (!e) { setHover(null); setLive(null); return }
    const q = toFig(e), now = !!q && inPaint(id, q)
    if (now && !hover?.in) sfx.pop()
    setHover({ id, x: e.clientX, y: e.clientY, in: now })
    if (now) { const [x, y] = toRef(lookRef.current, q![0], q![1]); setLive({ c: id, p: [Math.round(x * 2) / 2, Math.round(y * 2) / 2] }) } else setLive(null)
  }
  const dropStk = (id: string, e: { clientX: number; clientY: number }) => {
    setHover(null); setLive(null)
    const q = toFig(e)
    if (!q || !inPaint(id, q)) { sfx.tap(); setAim((a) => ({ n: (a?.n ?? 0) + 1, box: paintZone('a', lookRef.current) })); say('끌어서 얼굴에 붙여 봐!', 'Put it on the face!'); return }
    const [x, y] = toRef(lookRef.current, q[0], q[1]); sfx.pop(); keep({ c: id, p: [Math.round(x * 2) / 2, Math.round(y * 2) / 2] })
  }
  const keep = (m: Mark) => {
    const l = lookRef.current, p = [...(l.mk?.p ?? []), m]
    remember(l.mk); save({ ...l, mk: { ...l.mk, p: p.length > 400 ? p.slice(-400) : p } })
    setSpark((x) => ({ n: x.n + 1, at: 'm' }))
    if (p.length % 4 === 1) say(...PRAISE[(hop + p.length) % PRAISE.length]); setHop((n) => n + 1)
  }
  // 칠하는 동안 손끝에 큰 도구가 따라온다 (붓 머리가 손끝에 닿게)
  const brush = useRef<HTMLImageElement>(null)
  const wave = (e: { clientX: number; clientY: number } | null) => { const b = brush.current; if (!b) return; b.style.opacity = e ? '1' : '0'; if (e) { b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px' } }
  const show = () => setLive(cur.current ? { ...cur.current.m, p: [...cur.current.m.p] } : null)
  const down = (e: PointerEvent) => {
    if (cur.current) return
    const raw = toFig(e), q = toFig(at(e)); if (!q || !raw) return
    if (tool !== 'x' && (!tool || 'sa'.includes(catOf(tool)))) {
      const i = hitStk(raw)
      if (i >= 0) { const m = lookRef.current.mk!.p![i]; (e.currentTarget as Element).setPointerCapture?.(e.pointerId); cur.current = { m: { c: m.c, p: [...m.p] }, q: raw, t: 0, timer: 0, mv: i, o: [...m.p] }; setMoving(i); show(); sfx.pop(); return }
    }
    if (!tool) return
    if (!inPaint(tool, q)) { const c = catOf(tool); sfx.tap(); setAim((a) => ({ n: (a?.n ?? 0) + 1, box: paintZone(c, lookRef.current) })); say(...({ l: ['입술에 칠해 봐!', 'Paint the lips!'], y: ['눈 위에 칠해 봐!', 'Above the eyes!'], b: ['볼에 톡톡!', 'On the cheeks!'], g: ['얼굴에 뿌려 봐!', 'On the face!'], s: ['얼굴에 붙여 봐!', 'On the face!'], a: ['얼굴에 붙여 봐!', 'On the face!'], x: ['얼굴을 문질러 봐!', 'Rub the face!'] } as Record<string, [string, string]>)[c]); return }
    ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
    const c = catOf(tool), w = SIZES[size]
    cur.current = { m: { c: tool, p: [], ...('lybg'.includes(c) && w !== 1 ? { w } : {}) }, q, t: 0, timer: 0, was: lookRef.current.mk }; wave(at(e))
    if (c === 'x') { erase(q); return }
    if (c === 'g') spray(q); else addPt(q)
    if (c === 'b' || c === 's' || c === 'a') sfx.pop(); else sfx.rub()
    // 꾹 누르고 있으면: 반짝이는 계속 뿌려지고, 볼터치는 더 진해진다
    if (c === 'g' || c === 'b') cur.current.timer = window.setInterval(() => { const k = cur.current; if (!k || k.m.p.length > 1600) return; if (c === 'g') { spray(k.q); sfx.rub(1.6) } else if (k.m.p.length < 10) addPt(k.q); show() }, c === 'g' ? 110 : 260)
    show()
  }
  const move = (e: PointerEvent) => {
    const k = cur.current; if (!k) return
    const q = toFig(k.mv !== undefined ? e : at(e)); if (!q) return
    if (k.mv !== undefined) {
      if (!inPaint(k.m.c, q)) return
      const l = lookRef.current, [x0, y0] = toRef(l, k.q[0], k.q[1]), [x, y] = toRef(l, q[0], q[1])
      k.m.p = [Math.round((k.o![0] + x - x0) * 2) / 2, Math.round((k.o![1] + y - y0) * 2) / 2]; show(); return
    }
    if (!tool) return
    wave(at(e))
    const c = catOf(tool), d = Math.hypot(q[0] - k.q[0], q[1] - k.q[1])
    if (c === 'x') { if (d > 4) { k.q = q; erase(q) } return }
    if (c === 's' || c === 'a') return
    const step = (c === 'b' ? 10 : c === 'g' ? 14 : 2.5) * (k.m.w ?? 1)
    if (d < step || !inPaint(tool, q) || k.m.p.length > 1600) return
    k.q = q; if (c === 'g') spray(q); else addPt(q)
    const now = performance.now(); if (now - k.t > 110) { k.t = now; sfx.rub(c === 'g' ? 1.6 : 1) }
    show()
  }
  const up = () => {
    const k = cur.current; if (!k) return
    cur.current = null; clearInterval(k.timer); setLive(null); setMoving(null); wave(null)
    if (k.mv !== undefined) {
      const l = lookRef.current, p = [...(l.mk?.p ?? [])]
      if (p[k.mv] && (k.m.p[0] !== k.o![0] || k.m.p[1] !== k.o![1])) { p[k.mv] = k.m; remember(l.mk); save({ ...l, mk: { ...l.mk, p } }); sfx.pop(); setSpark((x) => ({ n: x.n + 1, at: 'm' })) }
      return
    }
    if (k.m.c === 'x') { if (lookRef.current.mk !== k.was) remember(k.was); return } // 문질러 지운 것은 한 번에 되돌린다
    if (!k.m.p.length) return
    keep(k.m)
  }
  useEffect(() => () => clearInterval(cur.current?.timer), [])
  const shown = live ? { ...look, mk: { ...look.mk, p: moving !== null ? (look.mk?.p ?? []).map((m, i) => (i === moving ? live : m)) : [...(look.mk?.p ?? []), live] } } : look
  const arg = useGame((g) => g.arg), enTab = (k: string) => (arg ? EN_TABS[arg]?.[k as Slot] : undefined), [enSeen, setEnSeen] = useState<string[]>([])
  const tabs: [Slot | 'g' | 'm', ReactNode][] = [...(ev ? [] : [['g', <Thumb k={'t' + String(look.g).padStart(2, '0')} face />] as [Slot | 'g', ReactNode]]), ...SLOTS.flatMap((x) => [[x.k, <Thumb k={x.icon} pair={x.k === 'e' || x.k === 'f'} />] as [Slot, ReactNode], ...(x.k === 'h' ? [['m', <img src={SRC + 'mk_l.webp'} alt="" draggable={false} />] as ['m', ReactNode]] : [])])]
  // 화장: 오른쪽 판이 들어가고 얼굴이 크게 보이며, 아래에 도구 줄이 나온다. 뒤로 단추는 옷 입히기로 돌아간다
  const mk = slot === 'm', leave = () => { setSlot('d'); setTool(null); setMcat(null); say('옷도 입혀 볼까?', "Let's dress up!") }
  return <div className={`room salon ${mk ? 'full mk' : ''}`}>
    <div className="stage">
      <svg className="scene" viewBox={SCENE_BOX} preserveAspectRatio="xMidYMax slice">{mk ? <Vanity /> : <Scene k="salon" />}</svg>
      <svg className={`guest ${slot === 'm' && (tool || look.mk?.p?.some((m) => 'sa'.includes(m.c[0]))) ? 'painting' : ''}`} viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMid meet" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {mk && <Mirror />}
        <g clipPath={mk ? 'url(#mkglass)' : undefined}><g className="zoom" ref={zoom} style={{ transform: mk ? MIRROR_AT : focus(FOCUS[slot === 'g' ? 'all' : slot]) }}>
          <Figure look={shown} />
          {aim && <rect key={"a" + aim.n} className="aim" x={aim.box[0]} y={aim.box[1]} width={aim.box[2]} height={aim.box[3]} rx={Math.min(aim.box[2], aim.box[3]) / 2} />}
          {spark.n > 0 && <Sparkles key={spark.n} n={spark.n} box={sparkBox(spark.at, look)} />}
        </g></g>
        {!look.d && slot === 'd' && <Hand x={860} y={640} d="right" />}
        {mk && !mcat && <Hand x={500} y={800} d="down" />}
      </svg>
    </div>
    {mk && tool && 'lbygx'.includes(catOf(tool)) && <img ref={brush} className={`mkbrush ${catOf(tool)}`} src={SRC + 'mk_' + catOf(tool) + '.webp'} alt="" draggable={false} />}
    {hover && !hover.in && <div className="fly" style={{ left: hover.x, top: hover.y + 24 }}>{artOf(hover.id)}</div>}
    <RoomBar back={mk ? leave : back}>{mk && hist.current.length > 0 && <Btn label="되돌리기" onTap={undoMk}><UndoIcon /></Btn>}{ev && look.d && <Btn label="다 했어요" className="go big" onTap={done}><CheckIcon /></Btn>}</RoomBar>
    {mk && <div className="tray mini mkpanel">
      {mcat && mcat !== 'x' && mcat !== 'a' && <div className="mkrow">
        {/* 붓 크기: 누를 때마다 작게 → 보통 → 크게. 지금 크기의 동그라미만 진하다 */}
        <button type="button" className="mksize" aria-label="붓 크기" onClick={sizeUp}><svg viewBox="0 0 70 60">{[0, 1, 2].map((i) => <circle key={i} cx={[9, 28, 53][i]} cy="30" r={[6, 10, 15][i]} fill={tool ? mkColor(tool) : '#ff7fa8'} opacity={i === size ? 1 : 0.25} />)}</svg></button>
        <div className="dots">{MK.find((m) => m.cat === mcat)!.list.map(([id, col], i) => <button key={id} type="button" className={`dot ${tool === id ? 'on' : ''} ${enMk?.[id] && !mkUsed.includes(id) ? 'call' : ''}`} aria-label={`${MK.find((m) => m.cat === mcat)!.name[0]} 색 ${i + 1}`} style={{ background: col }} onClick={() => pickTool(id)} />)}</div>
      </div>}
      {mcat === 'a' && <div className="cards">{MK.find((m) => m.cat === 'a')!.list.map(([id]) => <DragCard key={id} on={tool === id} label="얼굴 스티커" art={<MkThumb id={id} />} onTap={() => pickTool(id)} onMove={(e) => overStk(id, e)} onDrop={(e) => dropStk(id, e)} />)}</div>}
      <div className="mktools">{MK_TOOLS.map(([c, name]) => <button key={c} type="button" className={`mktool ${mcat === c ? 'on' : ''} ${enMk && Object.keys(enMk).some((k) => k[0] === c && !mkUsed.includes(k)) ? 'call' : ''}`} aria-label={name} onClick={() => openTool(c)}><img src={SRC + 'mk_' + c + '.webp'} alt="" draggable={false} /></button>)}</div>
    </div>}
    {!mk && <div className="tray">
      <div className="tabs">{tabs.map(([k, icon]) => <Btn key={k} label={k === 'g' ? '친구 고르기' : k === 'm' ? '화장' : SLOTS.find((x) => x.k === k)!.name[0]} on={slot === k} className={enTab(k) && !enSeen.includes(k) ? 'call' : ''} onTap={() => { setSlot(k); const en = enTab(k); if (en) { setEnSeen((a) => (a.includes(k) ? a : [...a, k])); return sayEn(en) } const n = k === 'm' ? ['예쁘게 화장해 볼까?', "Let's do makeup!"] as [string, string] : SLOTS.find((x) => x.k === k)?.name; if (n) say(...n); else say('누구를 꾸며 줄까?', 'Who shall we dress?') }}>{icon}</Btn>)}</div>
      <div className="cards">
        {slot === 'g' ? GUESTS.map((g, i) => <button key={i} className={`card ${look.g === i + 1 ? 'on' : ''}`} aria-label={g.name} onClick={() => { sfx.pop(); save({ ...look, g: i + 1, h: look.h ?? g.hair }); setHop((n) => n + 1); setSpark((x) => ({ n: x.n + 1, at: 'g' })); say(`안녕! 나는 ${g.name}야!`, 'Hello!') }}><Thumb k={'t' + String(i + 1).padStart(2, '0')} face hair={g.hair} /></button>)
          : list.map((id) => <DragCard key={id} on={look[slot] === id} className={ev?.dresses.includes(id) ? 'pick' : ''} label={def!.name[0]} art={<Thumb k={id} pair={slot === 'e' || slot === 'f'} />} onTap={() => tapCard(id)} onMove={(e) => over(id, e)} onDrop={(e) => drop(id, e)} />)}
      </div>
    </div>}
  </div>
}

/** 예전 인형 꾸미기로 가는 단추 그림: 양 갈래 머리 인형 얼굴 */
const DollIcon = () => <svg viewBox="-50 -50 100 100"><circle cx="-30" cy="-6" r="16" fill="#8a5a3c" /><circle cx="30" cy="-6" r="16" fill="#8a5a3c" /><circle r="30" fill="#ffe0cc" /><path d="M-30-6a30 30 0 0 1 60 0c-8-14-22-18-30-10-8-8-22-4-30 10Z" fill="#8a5a3c" /><circle cx="-11" cy="4" r="4" fill="#4a3426" /><circle cx="11" cy="4" r="4" fill="#4a3426" /><ellipse cx="-18" cy="14" rx="6" ry="4" fill="#ffa8b8" /><ellipse cx="18" cy="14" rx="6" ry="4" fill="#ffa8b8" /><path d="M-6 16q6 6 12 0" stroke="#e06a7a" strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="-26" cy="-30" r="7" fill="#ff8fb1" /></svg>

/** 고르는 칸의 작은 그림. 귀걸이·신발은 두 짝을 나란히, 손님은 얼굴만 */
function Thumb({ k, pair, face, hair }: { k: string; pair?: boolean; face?: boolean; hair?: string }) {
  if (face) return <svg viewBox="300 40 400 400">{hair && <Pic k={hair} l={{ g: +k.slice(1), h: hair }} />}<Pic k={k} />{hair && <HairPic h={hair} l={{ g: +k.slice(1), h: hair }} />}</svg>
  if (pair) return <span className="pair"><img src={SRC + k + 'R.webp'} alt="" draggable={false} /><img src={SRC + k + 'L.webp'} alt="" draggable={false} /></span>
  return <img src={SRC + k + '.webp'} alt="" draggable={false} />
}

const zoneKey = (id: string) => id[0]
/** 화장 도구 줄: 그림은 public/salon/mk_*.webp (tools/salon-tools.py) */
/** 손가락으로 칠할 때 칠해지는 자리가 손끝보다 이만큼(화면 px) 위다 */
const TIP = 18
const MK_TOOLS: [MkCat | 'x', string][] =[['l', '입술'], ['b', '볼터치'], ['y', '눈 화장'], ['g', '반짝이'], ['a', '얼굴 스티커'], ['x', '지우개']]
/** 끌어다 놓을 자리 이름 */
const PLACE: Record<string, [string, string]> = { d: ['몸', 'body'], h: ['머리', 'head'], c: ['머리 위', 'top of the head'], n: ['목', 'neck'], e: ['귀', 'ears'], f: ['발', 'feet'] }
/** 끌어다 놓을 자리 (1000×1300 틀). 손님마다 눈·어깨 자리를 따른다 */
function zoneOf(id: string, l: Look): number[] {
  const [gx, gy] = FITS['g' + bodyOf(l)], [sh] = FITS['b' + bodyOf(l)]
  switch (zoneKey(id)) {
    case 'h': return [gx - 110, gy - 150, 220, 230]
    case 'c': return [gx - 100, gy - 190, 200, 110]
    case 'e': return [gx - 110, gy - 20, 220, 90]
    case 'n': return [gx - 80, sh - 50, 160, 110]
    case 'f': return [330, 1130, 340, 130]
    default: return [320, sh - 10, 360, 560]
  }
}

/** 반짝이가 터질 자리: 바꾼 것 둘레 */
function sparkBox(at: Slot | 'g' | 'm', l: Look): number[] {
  const [gx, gy] = FITS['g' + bodyOf(l)]
  switch (at) {
    case 'h': case 'c': return [gx - 150, gy - 190, 300, 330]
    case 'm': case 'e': return [gx - 100, gy - 60, 200, 170]
    case 'n': return [gx - 110, gy + 120, 220, 140]
    case 'f': return [300, 1110, 400, 150]
    default: return [230, 120, 540, 1000]
  }
}
/** 반짝이 열네 개 (흰빛·금빛·분홍), 조금씩 늦게 톡톡 */
function Sparkles({ n, box: [x, y, w, h] }: { n: number; box: number[] }) {
  const r = (i: number) => { const v = Math.sin(n * 97.13 + i * 12.9898) * 43758.5453; return v - Math.floor(v) }
  const cols = ['#ffffff', '#ffe27a', '#ffb3d1', '#ffffff', '#fff3b0']
  return <g style={{ pointerEvents: 'none' }}>
    {Array.from({ length: 14 }, (_, i) => {
      const s = 10 + r(i * 3) * 22, cx = x + r(i * 3 + 1) * w, cy = y + r(i * 3 + 2) * h
      return <path key={i} className="spark" style={{ animationDelay: (r(i + 50) * 0.45).toFixed(2) + 's' }} fill={cols[i % cols.length]}
        d={`M${cx} ${cy - s}C${cx + s * 0.12} ${cy - s * 0.12} ${cx + s * 0.12} ${cy - s * 0.12} ${cx + s} ${cy}C${cx + s * 0.12} ${cy + s * 0.12} ${cx + s * 0.12} ${cy + s * 0.12} ${cx} ${cy + s}C${cx - s * 0.12} ${cy + s * 0.12} ${cx - s * 0.12} ${cy + s * 0.12} ${cx - s} ${cy}C${cx - s * 0.12} ${cy - s * 0.12} ${cx - s * 0.12} ${cy - s * 0.12} ${cx} ${cy - s}Z`} />
    })}
  </g>
}

// ---------------------------------------------------------------- 그곳에 가기
function Outing({ event, look, back }: { event: (typeof EVENTS)[number]; look: Look; back: () => void }) {
  const [shot, setShot] = useState<string | null>(null), [flash, setFlash] = useState(0), busy = useRef(false)
  useEffect(() => {
    sfx.twinkle(); say(...event.done)
    const was = useGame.getState().s.salon.stars
    if (!was.includes(event.id)) {
      edit((g) => { g.salon = { ...g.salon, stars: [...g.salon.stars, event.id] } })
      award('salon'); if (was.length + 1 >= EVENTS.length) award('gown')
    }
  }, [event])
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot) }, [shot])
  const snap = async () => {
    if (busy.current) return
    busy.current = true; sfx.snap(); setFlash((n) => n + 1)
    try {
      const W = 900, H = 1170, c = document.createElement('canvas'); c.width = W; c.height = H
      const g = c.getContext('2d')!
      g.drawImage(await svgImage(<Scene k={event.id} />, '0 0 1000 1300', W, H), 0, 0, W, H)
      await paintLook(g, look, W, H)
      const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.86))
      if (b) { await keepPhoto('salon', b, event.id); setShot(URL.createObjectURL(b)); say('와, 멋진 사진이야! 추억 방에 넣어 둘게.', 'What a lovely photo!'); award('photo') }
    } finally { busy.current = false }
  }
  return <div className="room full salon">
    <div className="stage">
      <svg className="scene" viewBox={SCENE_BOX} preserveAspectRatio="xMidYMax slice"><Scene k={event.id} /></svg>
      <svg className="guest" viewBox="0 0 1000 1300" preserveAspectRatio="xMidYMax meet"><g transform="translate(500 1262) scale(.8) translate(-500 -1262)"><g className="walkin" style={{ transformOrigin: '500px 1250px' }}><g className="bob" style={{ transformOrigin: '500px 1250px' }}><Figure look={look} /></g></g></g></svg>
      <Confetti k={1} />
    </div>
    <RoomBar back={back}><Btn label="사진 찍기" className="snap big" onTap={snap}><CameraIcon /></Btn></RoomBar>
    <div className="foot right"><Btn label="초대장으로" className="go big" onTap={back}><NextIcon /></Btn></div>
    {flash > 0 && <div className="flash" key={flash} />}
    {shot && <div className="shot"><img src={shot} alt="내가 찍은 사진" /><Btn label="좋아요" className="go" onTap={() => setShot(null)}><CheckIcon /></Btn></div>}
  </div>
}

/** 꾸민 손님을 캔버스에 그린다 (손님 틀 1000×1300 을 W×H 로). 사진 찍기와 무대 감독(Stage.tsx)이 같이 쓴다 */
export async function paintLook(g: CanvasRenderingContext2D, look: Look, W: number, H: number) {
      const k = W / 1000
      for (const id of layers(look)) {
        if (id === 'MK' || id === 'MK2') { await drawMakeup(g, look, k, (s, n) => svgImage(<StickerArt id={s} />, '-55 -55 110 110', n, n), id === 'MK2'); continue }
        if (id === 'MQ') { // 귀 조각 위에 화장을 한 번 더 (화면의 EarMakeup 과 같게)
          const q = earKey(look), im = await loadPic(SRC + q + '.webp'), [x, y, w, h] = boxOf(q, look); if (!im) continue
          const o = document.createElement('canvas'); o.width = W; o.height = H; const og = o.getContext('2d')!
          og.drawImage(im, x * k, y * k, w * k, h * k); await drawMakeup(og, look, k, (s, n) => svgImage(<StickerArt id={s} />, '-55 -55 110 110', n, n), false)
          og.globalAlpha = 1; og.globalCompositeOperation = 'destination-in'; og.drawImage(im, x * k, y * k, w * k, h * k); g.drawImage(o, 0, 0); continue
        }
        if (id === 'FA') { g.drawImage(await forearmCanvas(look, W, H, k), 0, 0); continue }
        if (id === 'AR' || (turning(look) && id === bodyKey(look))) { g.drawImage(await turnCanvas(look, W, H, k, id === 'AR' ? 'AR' : 'body'), 0, 0); continue }
        if (id === 'HD') {
          const bk = bodyKey(look), [x, y, w, h] = boxOf(bk, look), im = new Image(), wm = new Image(), a = FITS['w' + bk]; im.src = SRC + bk + '.webp'; wm.src = SRC + 'w' + bk + '.webp'; await im.decode(); await wm.decode()
          for (const [cx, cy, cw, ch, dx, dy] of hands(look)) {
            // 손만(팔 가리개 자리), 종 모양 소매는 손목 쪽이 부드럽게 사라지게
            const o = document.createElement('canvas'); o.width = W; o.height = H; const og = o.getContext('2d')!
            og.drawImage(wm, a[0] * k, a[1] * k, a[2] * k, a[3] * k); og.globalCompositeOperation = 'source-in'; og.drawImage(im, x * k, y * k, w * k, h * k)
            const gr = og.createLinearGradient(0, (cy + 6) * k, 0, (cy + 22) * k); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000')
            og.globalCompositeOperation = 'destination-in'; og.fillStyle = SLEEVE[look.d!][4] ? gr : '#000'; og.fillRect(cx * k, cy * k, cw * k, ch * k)
            g.drawImage(o, dx * k, dy * k)
          }
          continue
        }
        if (id === 'FT' || ((look.f || look.d) && id === bodyKey(look)) || (id[0] === 'p' && look.d)) {
          // 신발 신은 발: 몸은 신발 자리를 지우고, FT 는 신발 구멍 안에만 발을 얹는다
          const bk = bodyKey(look), pic = id[0] === 'p' ? id : bk, [x, y, w, h] = boxOf(pic, look), im = new Image(); im.src = SRC + pic + '.webp'; await im.decode()
          const o = document.createElement('canvas'); o.width = W; o.height = H; const og = o.getContext('2d')!
          if (id[0] === 'p') { og.drawImage(im, x * k, y * k, w * k, h * k); await coverCut(og, look, W, H, k, true) }
          else if (id === 'FT') {
            for (const s of ['L', 'R']) { const u = new Image(); u.src = SRC + 'u' + look.f + s + '.webp'; try { await u.decode() } catch { continue } const [a, b, c2, d] = boxOf(look.f + s, look); og.drawImage(u, a * k, b * k, c2 * k, d * k) }
            og.globalCompositeOperation = 'source-in'; og.drawImage(im, x * k, y * k, w * k, h * k)
          } else {
            og.drawImage(im, x * k, y * k, w * k, h * k); for (const [a, b, c2, d] of shoeHide(look)) og.clearRect(a * k, b * k, c2 * k, d * k)
            if (look.d && SLEEVE[look.d]) for (const m of ['w', 'v']) { const a = 'w' + bk, u = new Image(); u.src = SRC + m + bk + '.webp'; try { await u.decode(); og.globalCompositeOperation = 'destination-out'; og.drawImage(u, FITS[a][0] * k, FITS[a][1] * k, FITS[a][2] * k, FITS[a][3] * k) } catch { /* 가리개가 없으면 팔을 그대로 둔다 */ } }
            if (look.d) { og.globalCompositeOperation = 'source-over'; await coverCut(og, look, W, H, k, true, !SLEEVE[look.d]) }
          }
          g.drawImage(o, 0, 0); continue
        }
        const src = id[0] === '_' ? id.slice(1) : id, [x, y, w, h] = boxOf(src, look), im = new Image(); im.src = SRC + src + '.webp'; await im.decode()
        if (id[0] === 'h') {
          // 머리는 따로 그린 뒤 지운 자리를 빼고 얹는다
          const mi = await cutCanvas(id, look, W, H, k, [x, y, w, h])
          const o = document.createElement('canvas'); o.width = W; o.height = H; const og = o.getContext('2d')!
          og.drawImage(im, x * k, y * k, w * k, h * k); og.globalCompositeOperation = 'destination-out'; og.drawImage(mi, 0, 0)
          g.drawImage(o, 0, 0)
        } else g.drawImage(im, x * k, y * k, w * k, h * k)
      }
}

/** 옷 공방 놀이 단추: 리본 줄무늬 천 */
const WorkshopIcon = () => <svg viewBox="0 0 64 64">{['#ff8fb1', '#7cc6ff', '#ffd166', '#ff8fb1'].map((c, i) => <rect key={i} x="12" y={12 + i * 11} width="40" height="9" rx="4.5" fill={c} />)}<path d="M9 8v48M55 8v48" stroke="#b9773e" strokeWidth="5" strokeLinecap="round" /></svg>
