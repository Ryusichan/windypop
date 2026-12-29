/** 아이가 만든 것들의 저장 꼴. 바꾸면 store.ts 의 VERSION 을 올리고 migrate 에 옮기는 코드를 넣는다. */

/** 손가락으로 그은 길. p 는 x,y,x,y… */
export interface Stroke { t: string; c: string; w: number; p: number[] }
/** 어딘가에 올려 둔 것 (스티커, 토핑) */
export interface Placed { k: string; x: number; y: number; r?: number; s?: number; c?: string }

export type Slot = 'dress' | 'top' | 'bottom' | 'socks' | 'shoes' | 'hat' | 'neck' | 'ear' | 'bag' | 'wings' | 'hand'
export interface Worn { id: string; c: string }

export interface Doll {
  id: string
  name: string
  skin: string
  eyes: number
  eyeColor: string
  hair: { id: string; c: string }
  wear: Partial<Record<Slot, Worn>>
  makeup: Stroke[]
  stickers: Placed[]
  /** 손톱 다섯 개: 색과 붙인 것 */
  nails: { c?: string; k?: string }[]
  pose: string
  at: number
  /** 목소리 이름표를 녹음한 때 (소리는 사진 칸의 "v:이름표") */
  rec?: number
}

export interface Dish { id: string; recipe: string; colors: Record<string, string>; /** 쌓은 속재료, 찍은 쿠키 모양 */ layers?: string[]; toppings: Placed[]; lines: Stroke[]; at: number }

export interface Block { k: string; x: number; y: number; z: number; r: number; c: string }
export interface Build { id: string; name: string; theme: string; blocks: Block[]; at: number; /** 이 집에 사는 동물 */ pet?: string; /** 따라 짓는 본보기 */ plan?: string; /** 목소리 이름표 */ rec?: number }

export interface Pet {
  id: string
  name: string
  /** 0~100. 0 이 되어도 아프지 않다. 그림으로만 보여 준다 */
  food: number
  clean: number
  joy: number
  /** 친한 정도. 늘기만 한다 */
  love: number
  wear: Partial<Record<'hat' | 'neck' | 'body', Worn>>
  seen: number
  /** 아이가 짠 작은 공연 (재주 차례, 셋까지). 없으면 아직 안 짰다 */
  show?: ('down' | 'spin' | 'paw' | 'jump' | 'roll')[]
}

/** 정원의 한 자리. g 는 자란 만큼 (0 씨앗, 1 새싹, 2 봉오리·어린잎, 3 다 자람) */
export interface Bed { k: string; c: string; g: number; at: number }
/** 동물 방 꾸민 것. items 는 벽을 따라 여섯 자리 */
export interface PetHome { wall: Worn; floor: Worn; rug: Worn; bed: Worn; items: (Worn | null)[] }
/** 드레스 살롱 손님 한 명의 차림. g 는 손님(몸) 번호, 나머지는 그림 이름 (d07, h03, c01 …) */
/** 살롱 화장. l 입술 색, b 볼터치, y 눈 화장, s 얼굴 스티커 (l1, b2 …) */
/** 얼굴에 손가락으로 한 화장 한 번. c 는 도구(l1 입술 색, y2 눈 화장, b1 볼터치, s3 스티커, g1 반짝이),
 * p 는 x, y, x, y … (1번 손님 얼굴 gref 에 맞춘 1000×1300 틀이라 손님이 바뀌어도 얼굴을 따라간다) */
export interface Mark { c: string; p: number[]; w?: number } // w: 붓 크기 배수 (없으면 1, 판 16)
/** l·b·y·s 는 예전(판 5)에 한 번에 칠한 색, p 는 손가락으로 한 화장(판 6) */
export interface Makeup { l?: string; b?: string; y?: string; s?: string; p?: Mark[] }
export interface Look { g: number; h?: string; d?: string; c?: string; n?: string; e?: string; f?: string; mk?: Makeup }
/** 드레스 살롱: 초대장마다 마지막 차림, 다녀온 곳 */
/** show: '나만의 무대'에서 마지막으로 꾸민 공연 (판 24). k 무대에 선 손님(looks 의 이름표), moves 동작 세 칸(빈 칸은 null), flower 0 없음·1~3 꽃 색, art 액자의 그림(사진 이름표·'rainbow'·'' 없음) */
export interface Salon { looks: Record<string, Look>; stars: string[]; show?: { k: string; bg: string; light: string; moves: (string | null)[]; flower: number; art: string } }
/** 실에 꿴 구슬. list 는 "모양:색" */
export interface Beads { id: string; list: string[]; at: number }

/** 영어 모험. done: 해 본 날(이름 → 마지막으로 한 때), at: 하다 만 곳, book: 내가 고른 그림책 낱말,
 * words: 낱말마다 n 들은 횟수 · solo 도움 없이 고른 횟수 · help 도움 받아 고른 횟수 · at 마지막 때. 점수가 아니라 보호자가 보는 기록이다 */
/** at.m: 장면 놀이의 칸 (예전 낱말 놀이의 칸 번호와 섞이지 않게). made: 장면 놀이에서 만든 것 (칠한 색, 공연 차례). words.use: 장면에서 영어를 듣고 혼자 찾아 쓴 횟수 */
export interface English { done: Record<string, number>; at?: { day: string; step: number; m?: 1 }; book: string[]; words: Record<string, { n: number; solo: number; help: number; at: number; use?: number }>; made?: Record<string, string[]>; /** 내 말 카드: 극장·가게에서 아이가 만든 영어 문장(s)과 그 그림 낱말들(w). 같은 문장은 한 장만 */ cards?: { s: string; w: string[]; at: number }[] }

/** 영어 모험에서 만든 그림책 한 권: 표지 색(낱말 이름)과 낱말 네 장까지 */
/** 이야기책(영어 놀이터 '그림책 작가')의 한 장: 배경 자리, 나오는 물건 낱말, 고른 문장(0·1). 장의 차례가 처음·가운데·끝을 정한다 */
export interface StoryPage { bg: string; w?: string; s: 0 | 1 }
export interface EBook { id: string; cover: string; pages: string[]; at: number; mark?: string; /** 있으면 이야기책: 주인공 낱말과 장들 (pages 는 표지 그림용) */ story?: { hero: string; pages: StoryPage[] } }

export type PhotoKind = 'doll' | 'build' | 'dish' | 'pet' | 'party' | 'art' | 'garden' | 'salon'
export interface Photo { id: string; kind: PhotoKind; at: number; of?: string }

export interface Trash { at: number; kind: 'doll' | 'dish' | 'build' | 'photo' | 'beads' | 'ebook'; item: Doll | Dish | Build | Photo | Beads | EBook }

export interface Save {
  v: number
  dolls: Doll[]
  dishes: Dish[]
  builds: Build[]
  pets: Pet[]
  photos: Photo[]
  /** 받은 스티커: 이름 → 받은 때 */
  stickers: Record<string, number>
  diary: Placed[][]
  trash: Trash[]
  garden: (Bed | null)[]
  /** 정원에서 딴 것: 이름(꽃은 "이름:색") → 개수 */
  basket: Record<string, number>
  beads: Beads[]
  /** 영어 모험에서 만든 그림책들 (새것이 앞) */
  ebooks: EBook[]
  petHome: PetHome
  salon: Salon
  /** 지금 데리고 노는 인형·동물 */
  doll: string
  pet: string
  english: English
  /** 동물 방 발자국 따라가기에서 찾은 친구 (찾은 차례, dog·bird·rabbit·cat) */
  tracks?: string[]
  /** 블록 창문 수수께끼의 창 다섯 유리 색 (Window.tsx 의 GLASS 번호) */
  glass?: number[]
  /** 정원 관찰 도감에 넣은 것 (넣은 차례, Field.tsx 의 THINGS id) */
  field?: string[]
  /** 공 굴리기의 '내 코스' 여섯 자리 (Run.tsx 의 길 조각 이름, 빈 자리는 null) */
  run?: { slots: (string | null)[] }
  /** 3D 아이의 색 (부위 → 색). 보호자 방에서 고친다 */
  kid: Record<string, string>
  set: { voice: boolean; sound: boolean; music: boolean; english: boolean; /** 한국어로 말하고 영어 낱말을 한마디 덧붙인다 (english 가 꺼져 있을 때) */ mix: boolean; /** 안내하는 말이 기기 언어를 따른다 (한국어 기기면 한국어, 아니면 영어). 켜져 있으면 열 때마다 english·mix 를 기기에 맞춘다. 보호자가 말을 직접 고르면 꺼진다 */ auto?: boolean; /** 목소리 이름표 녹음 */ mic: boolean }
}
