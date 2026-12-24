// 8단계 "친구와 행복한 잔치"(L08, 99~112일째)의 장면 놀이. 새 틀 없이 찾기(Find)·꾸미기(MyHome) 틀에 그림과 말만 바꿨다.
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 찾기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look9.tsx.
// 7일째의 "Do you like cake?"에는 맞고 틀린 답이 없다. 낱말 like 를 찾으면 된다.
import type { ReactNode } from 'react'
import type { SceneProps } from './kit'
import { Find, findN, type FindCfg } from './Days'
import { MyHome, WHAT, type HomeCfg } from './Days2'
import { BDAY, FEAST, GREET, HEART, JOIN, KIN, KIND, MANNER, MOOD, MUSIC, REVIEW1, REVIEW2, REVIEW3, STUFF } from './look9'

type Line = [string, string]
const MEET8 = (ko: string, en: string): Line => [ko + ' 하나씩 눌러 봐.', en + ' Tap each one.']
const LISTEN: Line = ['잘 듣고, 찾아 줘!', 'Listen, and find it!'], SEE: Line = ['무엇이 보일까? 맞는 것을 눌러 줘!', 'What do you see? Tap the right one.']
const SHELF: Line = ['선반에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it on the shelf! Listen and find."]
const SAYIT: Line = ['뭐라고 말할까? 맞는 것을 눌러 줘!', 'What do we say? Tap the right one.']
const MY: Record<string, string> = { aunt: 'This is my aunt.', uncle: 'This is my uncle.', cousin: 'This is my cousin.' }
const FUN: Record<string, string> = { birthday: 'Happy birthday!', party: "It's a birthday party.", gift: 'A gift for you!', candle: 'I see a candle.', balloon: 'I see a balloon.', invitation: "It's an invitation.", music: 'I like music.', song: 'Sing a song.', drum: 'Play the drum.' }
const LETS: Record<string, string> = { sing: "Let's sing.", clap: "Let's clap.", laugh: "Let's laugh.", love: 'I love you.', like: 'I like cake.', need: 'I need water.', help: 'Can I help you?', share: "Let's share.", wait: 'Please wait.' }
const FEEL: Record<string, string> = { tired: 'I am tired.', excited: 'I am excited.', surprised: 'I am surprised.' }
const NICE: Record<string, string> = { sorry: "I'm sorry.", excuse_me: 'Excuse me.', you_re_welcome: "You're welcome.", good_morning: 'Good morning!', good_afternoon: 'Good afternoon!', good_night: 'Good night!' }
const ALL = { ...MY, ...FUN, ...LETS, ...FEEL, ...NICE }
const FIND: Record<string, FindCfg> = {
  L08D01: { look: KIN, meet: true, tray: true, line: MY, asks: ['uncle', 'aunt', 'cousin'], sentence: { s: 'This is my cousin.', w: 'cousin' }, say: { meet: MEET8('우리 가족이 놀러 왔어!', 'My family is here!'), ask: LISTEN, sent: ['누구일까? 맞는 사람을 눌러 줘!', 'Who is it? Tap the right one.'] } },
  L08D02: { look: BDAY, meet: true, tray: true, line: FUN, asks: ['gift', 'birthday', 'party'], sentence: { s: "It's a birthday party.", w: 'party' }, say: { meet: MEET8('오늘은 생일이야!', "It's a birthday today!"), ask: LISTEN, sent: WHAT } },
  L08D03: { look: STUFF, meet: true, tray: true, line: FUN, asks: ['invitation', 'candle', 'balloon'], sentence: { s: 'I see a balloon.', w: 'balloon' }, say: { meet: MEET8('잔치에 쓸 것들이야!', 'Things for the party!'), ask: LISTEN, sent: SEE } },
  L08D04: { look: REVIEW1, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L08D05: { look: MUSIC, meet: true, tray: true, line: FUN, asks: ['drum', 'song', 'music'], sentence: { s: 'I like music.', w: 'music' }, say: { meet: MEET8('음악회가 열렸어!', "It's a music show!"), ask: LISTEN, sent: ['무엇을 좋아할까? 맞는 것을 눌러 줘!', 'What do you like? Tap the right one.'] } },
  L08D06: { look: JOIN, meet: true, tray: true, line: LETS, asks: ['clap', 'laugh', 'sing'], sentence: { s: "Let's sing.", w: 'sing' }, say: { meet: MEET8('다 같이 놀자!', "Let's play together!"), ask: LISTEN, sent: ['무엇을 같이 할까? 맞는 것을 눌러 줘!', 'What do we do together? Tap the right one.'] } },
  L08D07: { look: HEART, meet: true, tray: true, line: LETS, asks: ['need', 'love', 'like'], sentence: { s: 'Do you like cake?', w: 'like' }, say: { meet: MEET8('마음을 말하는 낱말이야!', 'Words from the heart!'), ask: LISTEN, sent: SAYIT } },
  L08D08: { look: REVIEW2, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L08D09: { look: MOOD, meet: true, tray: true, line: FEEL, asks: ['surprised', 'tired', 'excited'], sentence: { s: 'I am excited.', w: 'excited' }, say: { meet: MEET8('기분 얼굴이 셋 있어!', 'Three feeling faces!'), ask: LISTEN, sent: ['잔치에 가면 기분이 어떨까? 맞는 것을 눌러 줘!', 'How do you feel at a party? Tap the right one.'] } },
  L08D10: { look: KIND, meet: true, tray: true, line: LETS, asks: ['share', 'wait', 'help'], sentence: { s: 'Can I help you?', w: 'help' }, say: { meet: MEET8('친구와 사이좋게 지내자!', "Let's be kind to friends!"), ask: LISTEN, sent: SAYIT } },
  L08D11: { look: REVIEW3, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L08D12: { look: MANNER, meet: true, tray: true, line: NICE, asks: ['excuse_me', 'you_re_welcome', 'sorry'], sentence: { s: "I'm sorry.", w: 'sorry' }, say: { meet: MEET8('고운 말이 셋 있어!', 'Three kind words!'), ask: LISTEN, sent: SAYIT } },
  L08D13: { look: GREET, meet: true, tray: true, line: NICE, asks: ['good_night', 'good_afternoon', 'good_morning'], sentence: { s: 'Good morning, friends!', w: 'good_morning' }, say: { meet: MEET8('때마다 하는 인사야!', 'Hellos for each time of day!'), ask: LISTEN, sent: ['아침에는 뭐라고 인사할까? 맞는 것을 눌러 줘!', 'What do we say in the morning? Tap the right one.'] } },
}
const PARTY: Record<string, string> = { birthday: 'Happy birthday!', candle: 'I see a candle.', gift: 'A gift for you!', balloon: 'I see a balloon.', drum: "Let's sing." }
const MINE: HomeCfg = { look: FEAST, line: (w) => PARTY[w], say: [['생일 잔치를 차리자! 아래 그림을 눌러서 놓아 봐.', "Let's set up a birthday party! Tap the pictures below to put them in."], ['멋진 잔치야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a lovely party! Drag things to move them. Tap the green button when you finish.']] }
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 8단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE8: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  L08D14: scene(2, 'room', (p) => <MyHome {...p} cfg={MINE} />),
}
