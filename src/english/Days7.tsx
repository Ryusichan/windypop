// 7단계 "정원과 하루"(L07, 85~98일째)의 장면 놀이. 새 틀 없이 찾기(Find)·꾸미기(MyHome) 틀에 그림과 말만 바꿨다.
// 2·3·5·6·7·9일은 문질러 하기(Rub): 날씨·온도·씨앗·하루 때 카드를 고른 다음 창문이나 컵, 화분, 유리병을 문지르면 바뀐다. 6일 유리병은 씨앗·뿌리·줄기가 차례로 쌓인다.
// 10·12일은 순서 맞추기(Order): 하루 일·끼니 카드를 벽 이야기판의 첫째·다음·마지막 칸에 끌어다 놓는다.
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look8.tsx.
// 13일째의 어제·오늘·내일은 그림 카드일 뿐이다. 달력도 출석도 없다.
import type { ReactNode } from 'react'
import type { SceneProps } from './kit'
import { Find, findN, type FindCfg } from './Days'
import { MyHome, type HomeCfg } from './Days2'
import { Rub, type RubCfg } from './Days5'
import { Order, type OrderCfg } from './Order'
import { DATES, DAYORDER, DAYSKY, GARDEN, MEALORDER, MYDAY, PLANT, REVIEW1, REVIEW2, REVIEW3, SKY, TEMP, TIME, WEATHER } from './look8'

type Line = [string, string]
const MEET7 = (ko: string, en: string): Line => [ko + ' 하나씩 눌러 봐.', en + ' Tap each one.']
const LISTEN: Line = ['잘 듣고, 찾아 줘!', 'Listen, and find it!'], SEE: Line = ['무엇이 보일까? 맞는 것을 눌러 줘!', 'What do you see? Tap the right one.']
const SHELF: Line = ['선반에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it on the shelf! Listen and find."]
const SEEN: Record<string, string> = { sun: 'I see the sun.', moon: 'I see the moon.', cloud: 'I see a cloud.', rain: 'I see rain.', snow: 'I see snow.', wind: 'I feel the wind.' }
const IT: Record<string, string> = { sunny: 'It is sunny.', rainy: 'It is rainy.', cloudy: 'It is cloudy.', hot: 'It is hot.', cold: 'It is cold.', warm: 'It is warm.', morning: 'It is morning.', afternoon: 'It is afternoon.', night: 'It is night.' }
const DO: Record<string, string> = { plant: 'Plant a seed.', grow: 'Grow, grow, grow!', pick: 'Pick a flower.', wake_up: 'I wake up in the morning.', get_dressed: 'I get dressed.', go_to_bed: 'I go to bed at night.', breakfast: 'I eat breakfast.', lunch: 'I eat lunch.', dinner: 'I eat dinner.', today: 'Today!', tomorrow: 'See you tomorrow.', yesterday: 'Yesterday!' }
const ALL = { ...SEEN, ...IT, ...DO }
const FIND: Record<string, FindCfg> = {
  L07D01: { look: SKY, meet: true, tray: true, line: SEEN, asks: ['cloud', 'moon', 'sun'], sentence: { s: 'I see the sun.', w: 'sun' }, say: { meet: MEET7('하늘을 올려다봐!', 'Look up at the sky!'), ask: LISTEN, sent: SEE } },
  L07D04: { look: REVIEW1, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L07D08: { look: REVIEW2, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L07D11: { look: REVIEW3, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L07D13: { look: DATES, meet: true, tray: true, line: DO, asks: ['today', 'yesterday', 'tomorrow'], sentence: { s: 'See you tomorrow.', w: 'tomorrow' }, say: { meet: MEET7('어제, 오늘, 내일 카드야!', 'Yesterday, today and tomorrow!'), ask: LISTEN, sent: ['언제 또 만날까? 맞는 것을 눌러 줘!', 'When do we meet again? Tap the right one.'] } },
}
const RUB_FREE: Line = ['다 했어! 마음대로 골라서 문질러 봐. 다 놀면 초록 단추를 눌러.', 'All done! Pick and rub as you like. Tap the green button when you finish.']
const RUB: Record<string, RubCfg> = {
  L07D05: { look: TEMP, words: ['hot', 'warm', 'cold'], asks: ['hot', 'cold', 'warm'], line: IT, sentence: { s: 'It is cold.', w: 'cold' }, say: { ask: ['컵을 바꿔 보자! 들리는 것을 고른 다음, 컵을 쓱쓱 문질러 봐.', "Let's change the cup! Pick the one you hear, then rub the cup."], free: RUB_FREE } },
  L07D03: { look: DAYSKY, words: ['sunny', 'cloudy', 'rainy'], asks: ['rainy', 'cloudy', 'sunny'], line: IT, sentence: { s: 'It is sunny.', w: 'sunny' }, say: { ask: ['오늘 날씨를 바꿔 보자! 들리는 날씨를 고른 다음, 창문을 쓱쓱 문질러 봐.', "Let's change today's weather! Pick the weather you hear, then rub the window."], free: RUB_FREE } },
  L07D06: { look: PLANT, words: ['seed', 'root', 'stem'], asks: ['seed', 'root', 'stem'], line: { seed: 'This is a seed.', root: 'The root grows down.', stem: 'The stem grows up.' }, sentence: { s: 'I see a seed.', w: 'seed' }, say: { ask: ['유리병 속 씨앗을 키워 보자! 들리는 것을 고른 다음, 병을 쓱쓱 문질러 봐.', "Let's grow a seed in the jar! Pick the one you hear, then rub the jar."], free: RUB_FREE } },
  L07D02: { look: WEATHER, words: ['rain', 'snow', 'wind'], asks: ['rain', 'snow', 'wind'], line: SEEN, sentence: { s: 'I see snow.', w: 'snow' }, say: { ask: ['마을 날씨를 바꿔 보자! 들리는 날씨를 고른 다음, 창문을 쓱쓱 문질러 봐.', "Let's change the weather! Pick the weather you hear, then rub the window."], free: RUB_FREE } },
  L07D07: { look: GARDEN, words: ['plant', 'grow', 'pick'], asks: ['plant', 'grow', 'pick'], line: DO, sentence: { s: 'Plant a seed.', w: 'plant' }, say: { ask: ['꽃을 키워 보자! 들리는 것을 고른 다음, 화분을 쓱쓱 문질러 봐.', "Let's grow a flower! Pick the one you hear, then rub the pot."], free: RUB_FREE } },
  L07D09: { look: TIME, words: ['morning', 'afternoon', 'night'], asks: ['morning', 'afternoon', 'night'], line: IT, sentence: { s: 'It is night.', w: 'night' }, say: { ask: ['하늘을 바꿔 보자! 들리는 때를 고른 다음, 창문을 쓱쓱 문질러 봐.', "Let's change the sky! Pick the time you hear, then rub the window."], free: RUB_FREE } },
}
const ORDER: Record<string, OrderCfg> = {
  L07D10: { look: DAYORDER, words: ['wake_up', 'get_dressed', 'go_to_bed'], line: { wake_up: 'First, I wake up.', get_dressed: 'Next, I get dressed.', go_to_bed: 'Last, I go to bed.' }, sentence: { s: 'I wake up in the morning.', w: 'wake_up' }, say: { ask: ['이야기 차례를 맞춰 보자! 잘 듣고, 맞는 카드를 반짝이는 칸에 끌어다 놓아 줘.', "Let's put the story in order! Listen, and drag the card to the shining box."], free: ['다 했어! 카드를 마음대로 바꿔 놓아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Move the cards as you like. Tap the green button when you finish.'] } },
  L07D12: { look: MEALORDER, words: ['breakfast', 'lunch', 'dinner'], line: { breakfast: 'First, I eat breakfast.', lunch: 'Next, I eat lunch.', dinner: 'Last, I eat dinner.' }, sentence: { s: 'I eat breakfast.', w: 'breakfast' }, say: { ask: ['이야기 차례를 맞춰 보자! 잘 듣고, 맞는 카드를 반짝이는 칸에 끌어다 놓아 줘.', "Let's put the story in order! Listen, and drag the card to the shining box."], free: ['다 했어! 카드를 마음대로 바꿔 놓아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Move the cards as you like. Tap the green button when you finish.'] } },
}
const MINE: HomeCfg = { look: MYDAY, line: (w) => SEEN[w] ?? (w === 'seed' ? 'I plant a seed.' : 'It grows!'), say: [['내 하루 그림을 만들자! 아래 그림을 눌러서 놓아 봐.', "Let's make a picture of your day! Tap the pictures below to put them in."], ['멋진 하루야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a lovely day! Drag things to move them. Tap the green button when you finish.']] }
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 7단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE7: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(RUB).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Rub {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(ORDER).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Order {...p} cfg={cfg} />)])),
  L07D14: scene(2, 'room', (p) => <MyHome {...p} cfg={MINE} />),
}
