// 7단계 "정원과 하루"(L07, 85~98일째)의 장면 놀이. 새 틀 없이 찾기(Find)·꾸미기(MyHome) 틀에 그림과 말만 바꿨다.
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 찾기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look8.tsx.
// 13일째의 어제·오늘·내일은 그림 카드일 뿐이다. 달력도 출석도 없다.
import type { ReactNode } from 'react'
import type { SceneProps } from './kit'
import { Find, findN, type FindCfg } from './Days'
import { MyHome, WHAT, type HomeCfg } from './Days2'
import { DATES, DAYSKY, GARDEN, MEALS, MYDAY, PLANT, REVIEW1, REVIEW2, REVIEW3, ROUTINE, SKY, TEMP, TIME, WEATHER } from './look8'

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
  L07D02: { look: WEATHER, meet: true, tray: true, line: SEEN, asks: ['wind', 'rain', 'snow'], sentence: { s: 'I see snow.', w: 'snow' }, say: { meet: MEET7('날씨가 바뀌어!', 'The weather is changing!'), ask: LISTEN, sent: SEE } },
  L07D03: { look: DAYSKY, meet: true, tray: true, line: IT, asks: ['rainy', 'cloudy', 'sunny'], sentence: { s: 'It is sunny.', w: 'sunny' }, say: { meet: MEET7('날씨 그림이 석 장 있어!', 'Three weather pictures!'), ask: LISTEN, sent: ['오늘 날씨는 어떨까? 맞는 것을 눌러 줘!', 'How is the weather? Tap the right one.'] } },
  L07D04: { look: REVIEW1, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L07D05: { look: TEMP, meet: true, tray: true, line: IT, asks: ['hot', 'warm', 'cold'], sentence: { s: 'It is cold.', w: 'cold' }, say: { meet: MEET7('덥고, 춥고, 따뜻해!', 'Hot, cold and warm!'), ask: LISTEN, sent: WHAT } },
  L07D06: { look: PLANT, meet: true, tray: true, asks: ['stem', 'seed', 'root'], sentence: { s: 'I see a seed.', w: 'seed' }, say: { meet: MEET7('정원에 왔어!', "We're in the garden!"), ask: LISTEN, sent: SEE } },
  L07D07: { look: GARDEN, meet: true, tray: true, line: DO, asks: ['grow', 'pick', 'plant'], sentence: { s: 'Plant a seed.', w: 'plant' }, say: { meet: MEET7('정원을 가꾸자!', "Let's work in the garden!"), ask: LISTEN, sent: ['씨앗을 어떻게 할까? 맞는 것을 눌러 줘!', 'What do we do with a seed? Tap the right one.'] } },
  L07D08: { look: REVIEW2, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L07D09: { look: TIME, meet: true, tray: true, line: IT, asks: ['afternoon', 'morning', 'night'], sentence: { s: 'It is night.', w: 'night' }, say: { meet: MEET7('아침, 낮, 밤이야!', 'Morning, afternoon and night!'), ask: LISTEN, sent: ['지금은 언제일까? 맞는 것을 눌러 줘!', 'What time of day is it? Tap the right one.'] } },
  L07D10: { look: ROUTINE, meet: true, tray: true, line: DO, asks: ['get_dressed', 'go_to_bed', 'wake_up'], sentence: { s: 'I wake up in the morning.', w: 'wake_up' }, say: { meet: MEET7('인형의 하루야!', "It's the doll's day!"), ask: LISTEN, sent: ['아침에 무엇을 할까? 맞는 것을 눌러 줘!', 'What do we do in the morning? Tap the right one.'] } },
  L07D11: { look: REVIEW3, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L07D12: { look: MEALS, meet: true, tray: true, line: DO, asks: ['lunch', 'dinner', 'breakfast'], sentence: { s: 'I eat breakfast.', w: 'breakfast' }, say: { meet: MEET7('밥이 세 번 나와!', 'Three meals!'), ask: LISTEN, sent: ['아침에 무엇을 먹을까? 맞는 것을 눌러 줘!', 'What do we eat in the morning? Tap the right one.'] } },
  L07D13: { look: DATES, meet: true, tray: true, line: DO, asks: ['today', 'yesterday', 'tomorrow'], sentence: { s: 'See you tomorrow.', w: 'tomorrow' }, say: { meet: MEET7('어제, 오늘, 내일 카드야!', 'Yesterday, today and tomorrow!'), ask: LISTEN, sent: ['언제 또 만날까? 맞는 것을 눌러 줘!', 'When do we meet again? Tap the right one.'] } },
}
const MINE: HomeCfg = { look: MYDAY, line: (w) => SEEN[w] ?? (w === 'seed' ? 'I plant a seed.' : 'It grows!'), say: [['내 하루 그림을 만들자! 아래 그림을 눌러서 놓아 봐.', "Let's make a picture of your day! Tap the pictures below to put them in."], ['멋진 하루야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a lovely day! Drag things to move them. Tap the green button when you finish.']] }
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 7단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE7: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  L07D14: scene(2, 'room', (p) => <MyHome {...p} cfg={MINE} />),
}
