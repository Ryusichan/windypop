import { useEffect } from 'react'
import { useGame } from './store'
import { Deco } from '../doll/deco'
import { say, talking } from './voice'
import { sfx } from './sfx'

/** 처음 해 본 일의 기념 스티커. 뽑기가 아니라 한 일에 정해져 있다 */
export const STICKERS: Record<string, { k: string; c: string; bg: string; say: string }> = {
  style: { k: 'bow', c: 'pink', bg: '#fff0f4', say: '새로운 멋을 만들었어! 리본 스티커야.' },
  makeup: { k: 'heart', c: 'red', bg: '#ffeef0', say: '화장을 해 봤구나! 하트 스티커야.' },
  nail: { k: 'gem', c: 'sky', bg: '#eef8ff', say: '손톱이 반짝반짝! 보석 스티커야.' },
  photo: { k: 'star', c: 'butter', bg: '#fff8e2', say: '찰칵! 별 스티커야.' },
  cake: { k: 'berry', c: 'red', bg: '#fff0ee', say: '첫 요리를 만들었어! 딸기 스티커야.' },
  chef: { k: 'sparkle', c: 'peach', bg: '#fff3ea', say: '요리를 다섯 가지나 만들었네! 반짝 스티커야.' },
  castle: { k: 'crown', c: 'butter', bg: '#fff8e2', say: '멋진 걸 지었어! 왕관 스티커야.' },
  explore: { k: 'rainbow', c: 'pink', bg: '#f1faff', say: '내가 지은 곳에 들어가 봤어! 무지개 스티커야.' },
  ball: { k: 'paw', c: 'brown', bg: '#fdf2e6', say: '공놀이 최고! 발바닥 스티커야.' },
  bath: { k: 'butterfly', c: 'sky', bg: '#eef8ff', say: '깨끗해졌다! 나비 스티커야.' },
  friend: { k: 'cat', c: 'peach', bg: '#fff3ea', say: '동물 친구랑 아주 친해졌어! 고양이 스티커야.' },
  party: { k: 'flower', c: 'lavender', bg: '#f5f0ff', say: '즐거운 잔치였어! 꽃 스티커야.' },
  bloom: { k: 'flower', c: 'pink', bg: '#fff0f4', say: '내가 키운 꽃이 피었어! 꽃 스티커야.' },
  harvest: { k: 'sparkle', c: 'mint', bg: '#eefaf1', say: '정원에서 처음 땄어! 초록 반짝이 스티커야.' },
  paint: { k: 'star', c: 'sky', bg: '#eef8ff', say: '멋진 그림을 그렸어! 파란 별 스티커야.' },
  beads: { k: 'gem', c: 'pink', bg: '#fff0f4', say: '예쁜 목걸이를 만들었어! 분홍 보석 스티커야.' },
  room: { k: 'paw', c: 'pink', bg: '#fff0f4', say: '동물 친구 방을 꾸며 줬어! 분홍 발바닥 스티커야.' },
  salon: { k: 'crown', c: 'pink', bg: '#fff0f4', say: '첫 손님을 예쁘게 꾸며 보냈어! 분홍 왕관 스티커야.' },
  gown: { k: 'gem', c: 'lavender', bg: '#f5f0ff', say: '초대장 다섯 장을 다 다녀왔어! 보라 보석 스티커야.' },
  trick: { k: 'star', c: 'pink', bg: '#fff0f4', say: '동물 친구가 재주를 부렸어! 분홍 별 스티커야.' },
  english: { k: 'star', c: 'lavender', bg: '#f5f0ff', say: '영어 모험을 했어! 보라 별 스티커야.' },
  home: { k: 'moon', c: 'lavender', bg: '#f5f0ff', say: '동물 친구 집이 생겼어! 달 스티커야.' },
}
export const StickerArt = ({ id }: { id: string }) => {
  const s = STICKERS[id]
  return <svg viewBox="-18 -18 36 36"><circle r="16.500" fill="#fff" /><circle r="14.500" fill={s.bg} /><Deco k={s.k} c={s.c} /></svg>
}

/** 스티커를 받았을 때 화면 위로 폴짝 */
export function StickerToast() {
  const got = useGame((s) => s.got)
  // 받은 일에 대한 말(칭찬)을 끊지 않게, 그 말이 끝날 즈음 안내한다
  useEffect(() => { if (!got) return; sfx.twinkle(); const t = window.setTimeout(() => say(STICKERS[got].say), talking()); return () => clearTimeout(t) }, [got])
  return got ? <div className="got" key={got}><StickerArt id={got} /></div> : null
}
