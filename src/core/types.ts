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
}

export interface Dish { id: string; recipe: string; colors: Record<string, string>; /** 쌓은 속재료, 찍은 쿠키 모양 */ layers?: string[]; toppings: Placed[]; lines: Stroke[]; at: number }

export interface Block { k: string; x: number; y: number; z: number; r: number; c: string }
export interface Build { id: string; name: string; theme: string; blocks: Block[]; at: number; /** 이 집에 사는 동물 */ pet?: string; /** 따라 짓는 본보기 */ plan?: string }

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
}

export type PhotoKind = 'doll' | 'build' | 'dish' | 'pet' | 'party'
export interface Photo { id: string; kind: PhotoKind; at: number; of?: string }

export interface Trash { at: number; kind: 'doll' | 'dish' | 'build' | 'photo'; item: Doll | Dish | Build | Photo }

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
  /** 지금 데리고 노는 인형·동물 */
  doll: string
  pet: string
  set: { voice: boolean; sound: boolean; music: boolean; english: boolean }
}
