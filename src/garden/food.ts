// 정원에서 딴 것 → 부엌 재료. (부엌이 3D 를 내려받지 않도록 따로 둔다)
import { basket, save } from '../core/store'

export const FROM_GARDEN: Record<string, string> = { berry: 'strawberry', carrot: 'carrot', tomato: 'tomato', corn: 'corn' }
/** 바구니에 있으면 하나 꺼내 쓴다 */
export function take(foods: string[]) {
  const got = foods.filter((f) => FROM_GARDEN[f] && save().basket[FROM_GARDEN[f]] > 0)
  for (const f of got) basket(FROM_GARDEN[f], -1)
  return got
}
