/**
 * 요리법. 손동작 단계를 이어 붙인 데이터라, 새 요리는 여기에 한 칸만 더하면 된다.
 * 단계의 실제 동작은 steps.tsx 에 있다.
 */
export type Step =
  /** 재료를 그릇에 담기. 같은 재료를 여러 번 쓰면 그만큼 담는다 */
  | { t: 'gather'; items: string[] }
  | { t: 'wash'; items: string[] }
  | { t: 'cut'; item: string; n: number }
  | { t: 'crack'; n: number }
  | { t: 'stir'; from: string; to: string; bits?: string[] }
  | { t: 'roll' }
  /** 쿠키 모양 찍기 */
  | { t: 'stamp' }
  | { t: 'pour'; into: 'tin' | 'glass' | 'pot' | 'cups'; c: string }
  | { t: 'heat'; by: 'oven' | 'pan' | 'pot' | 'blender'; what: string }
  /** 색을 골라 문질러 바르기. key 는 요리의 색 이름 */
  | { t: 'spread'; key: string; on: string; choices: string[]; say: string }
  /** 마음대로 쌓기 */
  | { t: 'lay'; items: string[]; into: 'burger' | 'sandwich' | 'gimbap' }
  /** 돌돌 말기 */
  | { t: 'wrap'; what: 'gimbap' | 'eggroll' }
  | { t: 'pat' }
  /** 마음껏 올리고 짜기 */
  | { t: 'top'; items: string[]; sauce?: boolean }

export interface Recipe { name: [string, string]; art: string; start: Record<string, string>; steps: Step[] }

const CREAM = ['pink', 'white', 'sky', 'mint', 'lavender', 'butter', 'peach', 'brown']
const SWEET = ['berry', 'berryhalf', 'blue', 'banana', 'orange', 'kiwi', 'grape', 'whip', 'choco', 'candy', 'sprinkle', 'scoop', 'heart', 'star', 'flower', 'candle', 'crown']
const SALTY = ['tomato', 'mushroom', 'corn', 'ham', 'cheese', 'shrimp', 'eggy', 'cucumber', 'carrot', 'onion', 'fishcake', 'lettuce', 'fish']

export const RECIPES: Record<string, Recipe> = {
  cake: { name: ['딸기 케이크', 'A strawberry cake'], art: 'cake', start: {}, steps: [
    { t: 'gather', items: ['flour', 'milk', 'butter', 'sugar'] }, { t: 'crack', n: 2 }, { t: 'stir', from: '#fffaf0', to: '#ffe6ae' }, { t: 'pour', into: 'tin', c: '#ffe6ae' }, { t: 'heat', by: 'oven', what: 'cake' },
    { t: 'spread', key: 'cream', on: 'cake', choices: CREAM, say: '무슨 색 크림을 바를까? 문질러서 발라 봐!' }, { t: 'top', items: SWEET, sauce: true }] },
  cookie: { name: ['동물 쿠키', 'Animal cookies'], art: 'cookie', start: {}, steps: [
    { t: 'gather', items: ['flour', 'butter', 'sugar', 'egg'] }, { t: 'stir', from: '#fffaf0', to: '#f3d7a6' }, { t: 'roll' }, { t: 'stamp' }, { t: 'heat', by: 'oven', what: 'cookie' }, { t: 'top', items: ['eye', 'smile', ...SWEET], sauce: true }] },
  pizza: { name: ['피자', 'A pizza'], art: 'pizza', start: {}, steps: [
    { t: 'wash', items: ['tomato', 'mushroom'] }, { t: 'cut', item: 'mushroom', n: 3 }, { t: 'roll' }, { t: 'spread', key: 'sauce', on: 'pizza', choices: ['red', 'white', 'green', 'pink'], say: '소스를 쓱쓱 발라 봐!' }, { t: 'top', items: SALTY, sauce: true }, { t: 'heat', by: 'oven', what: 'dish' }] },
  burger: { name: ['햄버거', 'A hamburger'], art: 'burger', start: {}, steps: [
    { t: 'wash', items: ['lettuce', 'tomato'] }, { t: 'cut', item: 'tomato', n: 3 }, { t: 'heat', by: 'pan', what: 'patty' }, { t: 'lay', into: 'burger', items: ['patty', 'cheese', 'lettuce', 'tomato', 'eggy', 'cucumber', 'sauce', 'shrimp', 'ham', 'fish', 'berry', 'banana'] }, { t: 'top', items: ['eye', 'smile', 'heart', 'star', ...SALTY] }] },
  gimbap: { name: ['김밥', 'Gimbap'], art: 'gimbap', start: {}, steps: [
    { t: 'wash', items: ['carrot', 'cucumber'] }, { t: 'cut', item: 'cucumber', n: 4 }, { t: 'spread', key: 'rice', on: 'seaweed', choices: [], say: '김 위에 밥을 골고루 펴 줘!' }, { t: 'lay', into: 'gimbap', items: ['carrot', 'cucumber', 'ham', 'eggy', 'cheese', 'fishcake', 'fish', 'berry', 'banana'] }, { t: 'wrap', what: 'gimbap' }, { t: 'top', items: ['eye', 'smile', 'heart', 'star', 'flower', 'carrot', 'onion'] }] },
  riceball: { name: ['주먹밥', 'A rice ball'], art: 'riceball', start: {}, steps: [
    { t: 'gather', items: ['rice', 'seaweed', 'carrot', 'fish'] }, { t: 'stir', from: '#fffdf6', to: '#fff6e2', bits: ['#ff9d4d', '#3f6653', '#8fc7ee'] }, { t: 'pat' }, { t: 'top', items: ['eye', 'smile', 'heart', 'flower', 'star', 'crown', ...SALTY] }] },
  tteok: { name: ['떡볶이', 'Tteokbokki'], art: 'tteok', start: { soup: 'red' }, steps: [
    { t: 'cut', item: 'fishcake', n: 3 }, { t: 'pour', into: 'pot', c: '#bfe6fb' }, { t: 'gather', items: ['ricecake', 'ricecake', 'fishcake', 'honey'] }, { t: 'stir', from: '#ffd9c9', to: '#f4697b' }, { t: 'heat', by: 'pot', what: 'tteok' }, { t: 'top', items: ['eggy', 'onion', 'fishcake', 'cheese', 'shrimp', 'corn', 'heart', 'star', 'carrot'] }] },
  eggroll: { name: ['계란말이', 'An egg roll'], art: 'eggroll', start: {}, steps: [
    { t: 'crack', n: 3 }, { t: 'cut', item: 'carrot', n: 4 }, { t: 'stir', from: '#ffe9a0', to: '#ffd45e', bits: ['#ff9d4d', '#7cc47f'] }, { t: 'wrap', what: 'eggroll' }, { t: 'top', items: ['onion', 'heart', 'star', 'flower', 'carrot', 'tomato', 'eye', 'smile'], sauce: true }] },
  juice: { name: ['과일 주스', 'Fruit juice'], art: 'juice', start: { juice: 'peach' }, steps: [
    { t: 'wash', items: ['orange', 'berry', 'kiwi'] }, { t: 'cut', item: 'orange', n: 2 }, { t: 'heat', by: 'blender', what: 'juice' }, { t: 'pour', into: 'glass', c: 'juice' }, { t: 'top', items: ['straw', 'parasol', 'orange', 'kiwi', 'berry', 'blue', 'scoop', 'heart', 'star', 'flower'] }] },
  cupcake: { name: ['컵케이크', 'A cupcake'], art: 'cupcake', start: {}, steps: [
    { t: 'gather', items: ['flour', 'egg', 'milk', 'choco'] }, { t: 'stir', from: '#fffaf0', to: '#d9a878' }, { t: 'pour', into: 'cups', c: '#d9a878' }, { t: 'heat', by: 'oven', what: 'cupcake' }, { t: 'spread', key: 'cream', on: 'cupcake', choices: CREAM, say: '크림을 빙글빙글 올려 줘! 무슨 색이 좋아?' }, { t: 'top', items: SWEET, sauce: true }] },
  rainbow: { name: ['무지개 케이크', 'A rainbow cake'], art: 'rainbow', start: {}, steps: [
    { t: 'gather', items: ['flour', 'milk', 'butter', 'honey'] }, { t: 'crack', n: 3 }, { t: 'stir', from: '#fffaf0', to: 'rainbow' }, { t: 'heat', by: 'oven', what: 'rainbow' }, { t: 'spread', key: 'cream', on: 'rainbow', choices: CREAM, say: '무지개 케이크에 크림을 발라 줘!' }, { t: 'top', items: ['crown', ...SWEET], sauce: true }] },
  sandwich: { name: ['샌드위치', 'A sandwich'], art: 'sandwich', start: {}, steps: [
    { t: 'wash', items: ['lettuce', 'cucumber'] }, { t: 'cut', item: 'cucumber', n: 3 }, { t: 'lay', into: 'sandwich', items: ['ham', 'cheese', 'lettuce', 'cucumber', 'tomato', 'eggy', 'berry', 'banana', 'shrimp', 'fish', 'patty', 'sauce'] }, { t: 'top', items: ['eye', 'smile', 'heart', 'star', 'flower', ...SALTY] }] },
  parfait: { name: ['아이스크림 파르페', 'An ice cream parfait'], art: 'parfait', start: { cream: 'pink' }, steps: [
    { t: 'wash', items: ['berry', 'blue', 'grape'] }, { t: 'cut', item: 'banana', n: 4 }, { t: 'top', items: ['scoop', 'whip', ...SWEET], sauce: true }] },
  /** 자유 요리: 무엇이든 올린다 */
  free: { name: ['내 마음대로 요리', 'My own dish'], art: 'plate', start: {}, steps: [{ t: 'top', items: [...new Set([...SWEET, ...SALTY, 'eye', 'smile', 'straw', 'parasol'])], sauce: true }] },
}
