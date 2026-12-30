// 집의 놀이 묶음 (기획서 v2.0의 '6개 놀이 공간'): 집의 방을 누르면 그 공간에서 할 수 있는 놀이 그림 2~8장이 뜨고,
// 그림을 누르면 그 놀이로 바로 들어간다. 3D 집은 그대로 두고 입구만 묶는다 (보호자 결정 2026-12-27).
// 방의 기능과 아이가 만든 것은 바뀌지 않는다. 카드의 entry 를 그 방이 takeEntry() 로 한 번 읽는다.
import type { ReactNode } from 'react'
import type { Room } from '../core/store'
import { Food } from '../cook/food'
import { PartyIcon } from '../cook/Kitchen'
import { MindIcon } from '../pets/Mind'
import { TracksIcon } from '../pets/Tracks'
import { LookCardArt } from '../blocks/Look'
import { RunIcon } from '../blocks/Run'
import { LabIcon } from '../lab/icon'

export interface Card { label: string; room: Room; entry?: string; art: ReactNode; say: [string, string] }
export interface Space { name: string; say: [string, string]; bg: string; cards: Card[] }

const V = (d: ReactNode, box = '0 0 64 64') => <svg viewBox={box}>{d}</svg>
const F = (d: ReactNode) => V(d, '-48 -48 96 96')

// ---- 카드 그림 (둥글고 검은 테두리 없이) ----
const DRESS = V(<><path d="M26 10h12l3 10-5 4 14 30H14l14-30-5-4z" fill="#ff9db5" /><path d="M24 24h16" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><circle cx="24" cy="44" r="2.5" fill="#fff" /><circle cx="34" cy="48" r="2.5" fill="#fff" /><circle cx="42" cy="42" r="2.5" fill="#fff" /></>)
const DOLL = V(<><circle cx="32" cy="30" r="16" fill="#ffe0cc" /><path d="M14 32c0-14 8-22 18-22s18 8 18 22c-4-6-10-9-18-9s-14 3-18 9z" fill="#8a5a3c" /><circle cx="26" cy="31" r="2.4" fill="#5a3a2a" /><circle cx="38" cy="31" r="2.4" fill="#5a3a2a" /><path d="M27 38q5 4 10 0" stroke="#e0607e" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M20 50h24l4 10H16z" fill="#ff9db5" /><path d="M44 14l6-4 2 7z" fill="#ffd166" /></>)
const PALETTE = V(<><path d="M32 8C16 8 6 20 8 34c2 12 14 20 22 16 4-2 2-8 6-10 6-3 16 2 20-6 4-10-6-26-24-26z" fill="#ffe7c4" /><circle cx="20" cy="24" r="5" fill="#f4576b" /><circle cx="32" cy="18" r="5" fill="#ffd43b" /><circle cx="44" cy="24" r="5" fill="#4f8fe6" /><circle cx="20" cy="38" r="5" fill="#69c48a" /></>)
const SCARF = V(<><path d="M10 20h44v12H10z" fill="#c0a6f0" /><path d="M10 20h11v12H10zM32 20h11v12H32z" fill="#ff9db5" /><path d="M40 32h10v24H40z" fill="#c0a6f0" /><path d="M40 44h10v12H40z" fill="#ff9db5" /><path d="M40 56l2 5M45 56v5M50 56l-1 5" stroke="#c0a6f0" strokeWidth="2.5" strokeLinecap="round" /></>)
const UMBRELLA = V(<><path d="M8 32a24 22 0 0 1 48 0c-4-3-8-3-12 0-4-3-8-3-12 0-4-3-8-3-12 0-4-3-8-3-12 0z" fill="#8fcdf4" /><path d="M32 32v18a5 5 0 0 1-10 0" stroke="#b08a6a" strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M12 8l-2 6M22 4l-2 6M46 6l-2 6M54 12l-2 6" stroke="#8fcdf4" strokeWidth="3" strokeLinecap="round" /></>)
const STAGE = V(<><path d="M6 10h52v44H6z" fill="#ffe7a8" /><path d="M6 8h52v8H6z" fill="#e0607e" /><path d="M6 16c8 12 10 26 4 38H6zM58 16c-8 12-10 26-4 38h4z" fill="#ff8fab" /><path d="M24 46h16v4H24z" fill="#d8b089" /><circle cx="32" cy="34" r="7" fill="#ffd0e0" /><path d="M26 46q6-8 12 0" fill="#ff9db5" /></>)
const BLOCKS = V(<><rect x="8" y="34" width="22" height="22" rx="6" fill="#ff9db5" /><rect x="34" y="34" width="22" height="22" rx="6" fill="#9fd6f5" /><rect x="21" y="10" width="22" height="22" rx="6" fill="#ffd866" /></>)
const PLAN = V(<><rect x="4" y="8" width="30" height="34" rx="6" fill="#dff0fb" /><path d="M10 24 19 15 28 24" fill="none" stroke="#7fbde6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><rect x="12" y="24" width="14" height="12" rx="2" fill="none" stroke="#7fbde6" strokeWidth="4" strokeLinejoin="round" /><path d="M33 30 46 19 59 30z" fill="#ffd866" stroke="#ffd866" strokeWidth="4" strokeLinejoin="round" /><rect x="36" y="30" width="20" height="10" rx="3" fill="#ff9db5" /><rect x="36" y="42" width="20" height="14" rx="3" fill="#9fd6f5" /></>)
const START = V(<><rect x="8" y="30" width="22" height="24" rx="5" fill="#ffd866" /><rect x="34" y="30" width="22" height="24" rx="5" fill="none" stroke="#7fbde6" strokeWidth="3.5" strokeDasharray="6 5" /><path d="M45 36v12M39 42h12" stroke="#7fbde6" strokeWidth="4" strokeLinecap="round" /><path d="M6 30 32 10 58 30z" fill="#ff9db5" /></>)
const PETHOUSE = V(<><path d="M8 30 32 10 56 30z" fill="#ff8fab" /><rect x="12" y="30" width="40" height="26" rx="4" fill="#ffe7c4" /><path d="M26 56V42a6 6 0 0 1 12 0v14z" fill="#b08a6a" /><circle cx="46" cy="50" r="6" fill="#f3c79c" /><path d="M41 45l-2-5 5 2zM51 45l2-5-5 2z" fill="#d9a070" /></>)
const POTS = V(<><path d="M20 14c-6 0-10-4-10-9 6 0 10 4 10 9zM20 12c5 0 9-4 9-9-5 0-9 4-9 9z" fill="#6fc274" /><path d="M20 30V12" stroke="#4f9a48" strokeWidth="3" /><circle cx="44" cy="10" r="6" fill="#ff8fb1" /><circle cx="44" cy="10" r="2.5" fill="#ffd166" /><path d="M44 30V16" stroke="#4f9a48" strokeWidth="3" /><path d="M44 24c-6 0-9-3-9-7 6 0 9 3 9 7z" fill="#6fc274" /><path d="M8 32h24l-3 22H11z" fill="#f3a0b5" /><path d="M32 32h24l-3 22H35z" fill="#8fcdf4" /><rect x="6" y="29" width="28" height="6" rx="3" fill="#e07f99" /><rect x="30" y="29" width="28" height="6" rx="3" fill="#62b2e6" /><path d="M2 58h60" stroke="#c98d52" strokeWidth="5" strokeLinecap="round" /></>)
const LENS = V(<><path d="M40 42l16 16" stroke="#c98d52" strokeWidth="8" strokeLinecap="round" /><circle cx="26" cy="28" r="19" fill="#dff3ff" stroke="#ffb45c" strokeWidth="6" /><ellipse cx="26" cy="31" rx="9" ry="10" fill="#e8453c" /><path d="M26 21v20" stroke="#3a2a2a" strokeWidth="2" /><circle cx="26" cy="20" r="4" fill="#3a2a2a" /><circle cx="22" cy="29" r="2.4" fill="#3a2a2a" /><circle cx="30" cy="29" r="2.4" fill="#3a2a2a" /><circle cx="23" cy="36" r="2" fill="#3a2a2a" /><circle cx="29" cy="36" r="2" fill="#3a2a2a" /></>)
const BRIDGE = V(<><path d="M4 40h56v20H4z" fill="#8fcdf4" /><path d="M10 46c6-3 10 3 16 0M34 52c6-3 10 3 16 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" /><path d="M2 38h14v6H2zM48 38h14v6H48z" fill="#9bd18a" /><rect x="12" y="34" width="40" height="6" rx="3" fill="#d8b089" /><circle cx="54" cy="28" r="5" fill="#ff9db5" /><path d="M54 33v5" stroke="#69c48a" strokeWidth="2.5" /></>)
const KITCHEN = V(<><path d="M10 30h44l-4 24H14z" fill="#ffd9c0" /><path d="M8 26h48v6H8z" fill="#ff9db5" /><path d="M24 22c0-6 4-8 0-14M32 22c0-6 4-8 0-14M40 22c0-6 4-8 0-14" stroke="#c9c2bd" strokeWidth="3" fill="none" strokeLinecap="round" /></>)
const PLATE = F(<><ellipse cx="0" cy="14" rx="40" ry="16" fill="#fff" /><ellipse cx="0" cy="12" rx="30" ry="10" fill="#f3e2d6" /><Food k="berry" x={-14} y={0} s={0.55} /><Food k="orange" x={14} y={-2} s={0.55} /><Food k="banana" x={0} y={-16} s={0.5} /></>)
const BREAD = F(<Food k="bread" s={1.1} />)
const SHARE = V(<><ellipse cx="18" cy="46" rx="14" ry="6" fill="#fff" /><ellipse cx="46" cy="46" rx="14" ry="6" fill="#fff" /><circle cx="14" cy="40" r="6" fill="#e0a868" /><circle cx="22" cy="40" r="6" fill="#e0a868" /><circle cx="42" cy="40" r="6" fill="#e0a868" /><circle cx="50" cy="40" r="6" fill="#e0a868" /><circle cx="32" cy="18" r="7" fill="#e0a868" /><circle cx="30" cy="16" r="1.5" fill="#7a4a2a" /><circle cx="34" cy="20" r="1.5" fill="#7a4a2a" /></>)
const SMOOTHIE = V(<><path d="M18 14h28l-4 42H22z" fill="#fff" /><path d="M20 26h24l-1 10H21z" fill="#ff9db5" /><path d="M21 36h22l-1 10H22z" fill="#ffd166" /><path d="M22 46h20l-1 8H23z" fill="#9fe0c4" /><path d="M38 14l6-10" stroke="#f4576b" strokeWidth="3.5" strokeLinecap="round" /></>)
const CAFE = V(<><path d="M8 28h48l-4 4H12z" fill="#b08a6a" /><path d="M10 10h44l-4 12H14z" fill="#ff8fab" /><path d="M20 10l-2 12M32 10v12M44 10l2 12" stroke="#fff" strokeWidth="4" /><path d="M20 38h18v10a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6z" fill="#fff" /><path d="M38 41h3a4 4 0 0 1 0 8h-3" stroke="#fff" strokeWidth="3" fill="none" /><path d="M26 34c0-3 2-3 0-6M32 34c0-3 2-3 0-6" stroke="#c9c2bd" strokeWidth="2" fill="none" strokeLinecap="round" /></>)
const LUNCH = V(<><rect x="6" y="20" width="52" height="34" rx="9" fill="#b98a58" /><rect x="6" y="16" width="52" height="34" rx="9" fill="#e3b985" />{[0, 1, 2].map((i) => <rect key={i} x={10 + i * 16} y="20" width="13" height="26" rx="4" fill="#c4955f" />)}<circle cx="16.5" cy="33" r="4.5" fill="#ff6f7f" /><circle cx="32.5" cy="27" r="4" fill="#fff6d6" /><circle cx="32.5" cy="39" r="4" fill="#fff6d6" />{[25, 33, 41].map((y) => <circle key={y} cx="48.5" cy={y} r="3" fill="none" stroke="#f6dcb2" strokeWidth="1.6" />)}</>)
const PAW = V(<><ellipse cx="32" cy="42" rx="13" ry="11" fill="#f3c79c" /><circle cx="17" cy="28" r="6" fill="#f3c79c" /><circle cx="27" cy="20" r="6" fill="#f3c79c" /><circle cx="39" cy="20" r="6" fill="#f3c79c" /><circle cx="48" cy="28" r="6" fill="#f3c79c" /><path d="M26 44q6 5 12 0" stroke="#e0607e" strokeWidth="2.4" fill="none" strokeLinecap="round" /></>)
const FLOWER = V(<><path d="M32 36v22" stroke="#69c48a" strokeWidth="4" strokeLinecap="round" /><path d="M32 50c-8-2-12-8-12-12 6 0 10 4 12 12z" fill="#69c48a" /><circle cx="32" cy="16" r="7" fill="#ff9db5" /><circle cx="22" cy="24" r="7" fill="#ff9db5" /><circle cx="42" cy="24" r="7" fill="#ff9db5" /><circle cx="26" cy="34" r="7" fill="#ff9db5" /><circle cx="38" cy="34" r="7" fill="#ff9db5" /><circle cx="32" cy="26" r="6" fill="#ffd166" /></>)
const PICNIC = V(<><path d="M4 50h56l-6 10H10z" fill="#ff9db5" /><path d="M14 50l-3 10M26 50l-1 10M38 50l1 10M50 50l3 10" stroke="#fff" strokeWidth="3" /><path d="M36 30h22l-3 20H39z" fill="#e0b070" /><path d="M38 30a9 10 0 0 1 18 0" fill="none" stroke="#c98d52" strokeWidth="4" strokeLinecap="round" /><circle cx="44" cy="28" r="6" fill="#f4576b" /><circle cx="52" cy="29" r="5" fill="#f4576b" /><circle cx="18" cy="34" r="12" fill="#f3b26b" /><path d="M8 28 7 16l9 7zM28 28l1-12-9 7z" fill="#f3b26b" /><circle cx="14" cy="33" r="2" fill="#5a3a2a" /><circle cx="22" cy="33" r="2" fill="#5a3a2a" /><path d="M15 39q3 3 6 0" stroke="#e0607e" strokeWidth="2" fill="none" strokeLinecap="round" /></>)
const DOOR = V(<><rect x="14" y="8" width="30" height="50" rx="8" fill="#c98d52" /><rect x="19" y="14" width="20" height="16" rx="5" fill="#e2ad74" /><circle cx="38" cy="36" r="3" fill="#ffd166" /><path d="M6 58h52" stroke="#d8b089" strokeWidth="5" strokeLinecap="round" /><rect x="42" y="40" width="18" height="16" rx="4" fill="#ff9db5" /><path d="M51 40v16M42 47h18" stroke="#fff" strokeWidth="3" /><path d="M51 40c-6-8-10 0-0 0c10 0 6-8 0 0z" fill="#f4576b" /></>)
const TOWN = V(<><path d="M6 56h52" stroke="#9bd18a" strokeWidth="6" strokeLinecap="round" /><path d="M10 32 22 22 34 32z" fill="#ff8fab" /><rect x="12" y="32" width="20" height="22" rx="3" fill="#ffe7c4" /><path d="M32 26 44 14 56 26z" fill="#8fcdf4" /><rect x="34" y="26" width="20" height="28" rx="3" fill="#fff5d6" /><rect x="40" y="40" width="8" height="14" rx="2" fill="#b08a6a" /><rect x="18" y="38" width="8" height="8" rx="2" fill="#8fcdf4" /></>)

/** 집의 방 이름 → 놀이 공간. 여기 없는 방(추억 방·다락·정원·마을·글자 블록)은 예전처럼 바로 열린다 */
export const SPACES: Record<string, Space> = {
  fashion: { name: '만들기 공방', bg: '#ffe6ed', say: ['만들기 공방! 꾸미고, 그리고, 만들어 보자. 무엇을 할까?', 'The making studio! What shall we make?'], cards: [
    { label: '드레스 살롱', room: 'salon', art: DRESS, say: ['드레스 살롱!', 'The dress salon!'] },
    { label: '인형 꾸미기', room: 'fashion', art: DOLL, say: ['인형 꾸미기!', 'Dress up the doll!'] },
    { label: '그림 그리기', room: 'art', art: PALETTE, say: ['그림 그리러 가자!', "Let's draw!"] },
    { label: '무늬 스카프', room: 'salon', entry: 'loom', art: SCARF, say: ['무늬 스카프를 짜 보자!', "Let's make a scarf!"] },
    { label: '비 오는 날 옷', room: 'salon', entry: 'rain', art: UMBRELLA, say: ['비 오는 날 무엇을 입을까?', 'What do we wear in the rain?'] },
    { label: '나만의 무대', room: 'salon', entry: 'stage', art: STAGE, say: ['나만의 무대를 꾸며 보자!', "Let's make a show!"] },
  ] },
  blocks: { name: '블록 공작소', bg: '#dcf1fd', say: ['블록 공작소! 무엇을 지어 볼까?', 'The block workshop! What shall we build?'], cards: [
    { label: '마음대로 짓기', room: 'blocks', entry: 'free', art: BLOCKS, say: ['마음대로 지어 보자!', 'Build what you like!'] },
    { label: '따라 짓기', room: 'blocks', entry: 'plan', art: PLAN, say: ['그림처럼 똑같이 지어 보자!', 'Build the same!'] },
    { label: '이어 짓기', room: 'blocks', entry: 'start', art: START, say: ['짓다 만 것을 마저 지어 줘!', 'Finish it!'] },
    { label: '동물 친구 집', room: 'blocks', entry: 'pet', art: PETHOUSE, say: ['동물 친구 집을 지어 주자!', 'A house for my pet!'] },
    { label: '개울 건너기', room: 'blocks', entry: 'river', art: BRIDGE, say: ['개울에 다리를 놓아 주자!', 'Build a bridge!'] },
    { label: '그림 보고 짓기', room: 'blocks', entry: 'look', art: <LookCardArt />, say: ['그림 카드를 보고 지어 보자!', 'Build what you see!'] },
    { label: '공 굴리기', room: 'blocks', entry: 'run', art: <RunIcon />, say: ['공 굴리기 길을 만들어 보자!', "Let's build a ball run!"] },
  ] },
  cook: { name: '꼬마 요리사', bg: '#fff6e0', say: ['꼬마 요리사! 무엇을 만들어 볼까?', 'Little chef! What shall we make?'], cards: [
    { label: '요리 고르기', room: 'cook', art: KITCHEN, say: ['어떤 요리를 할까?', 'What shall we cook?'] },
    { label: '손님 과일 접시', room: 'cook', entry: 'guest', art: PLATE, say: ['손님이 과일을 주문했어!', 'A guest is here!'] },
    { label: '반죽 빵', room: 'cook', entry: 'bread', art: BREAD, say: ['말랑말랑 빵을 만들자!', "Let's bake bread!"] },
    { label: '간식 나누기', room: 'cook', entry: 'share', art: SHARE, say: ['친구들과 간식을 나눠 보자!', "Let's share!"] },
    { label: '무지개 스무디', room: 'cook', entry: 'smoothie', art: SMOOTHIE, say: ['무지개 스무디를 만들자!', "Let's make a smoothie!"] },
    { label: '마을 카페', room: 'cook', entry: 'cafe', art: CAFE, say: ['마을 카페에 손님이 와!', 'The cafe is open!'] },
    { label: '도시락 세어 담기', room: 'cook', entry: 'count', art: LUNCH, say: ['소풍 도시락을 세어 담자!', "Let's pack and count!"] },
  ] },
  pets: { name: '펫과 정원', bg: '#e2f6e9', say: ['펫과 정원! 친구랑 놀까, 꽃을 키울까?', 'Pets and the garden! What shall we do?'], cards: [
    { label: '동물 친구', room: 'pets', art: PAW, say: ['동물 친구들이 기다리고 있어!', 'Our pets are waiting!'] },
    { label: '정원', room: 'garden', art: FLOWER, say: ['정원! 꽃을 보러 가자!', "Let's go to the garden!"] },
    { label: '두 화분', room: 'garden', entry: 'pots', art: POTS, say: ['두 화분에 씨앗을 심어 보자!', "Let's plant seeds in two pots!"] },
    { label: '관찰 도감', room: 'garden', entry: 'field', art: LENS, say: ['돋보기로 정원을 살펴보자!', "Let's look closely in the garden!"] },
    { label: '발자국 따라가기', room: 'pets', entry: 'tracks', art: <TracksIcon />, say: ['발자국을 따라가 보자!', "Let's follow the tracks!"] },
    { label: '마음 읽기', room: 'pets', entry: 'mind', art: <MindIcon />, say: ['친구 마음을 알아줄까?', "How does my friend feel?"] },
  ] },
  party: { name: '이야기 마을', bg: '#ffe8dc', say: ['이야기 마을! 잔치를 할까, 산책을 할까?', 'The story village! Where shall we go?'], cards: [
    { label: '생일잔치', room: 'party', art: <PartyIcon />, say: ['생일 축하해!', "It's party time!"] },
    { label: '고양이 피크닉', room: 'english', entry: 'picnic', art: PICNIC, say: ['고양이랑 소풍 가자!', "Let's have a picnic with the cat!"] },
    { label: '문 앞에 온 친구', room: 'lab', entry: 'door', art: DOOR, say: ['똑똑! 누가 놀러 왔을까?', 'Knock, knock! Who is it?'] },
    { label: '우리 마을', room: 'village', art: TOWN, say: ['우리 마을! 산책하러 가자!', "Let's go to our village!"] },
    { label: '놀이 마을', room: 'lab', art: <LabIcon />, say: ['놀이 마을! 그리고, 듣고, 살펴보자!', "Let's go to the play village!"] },
  ] },
}
