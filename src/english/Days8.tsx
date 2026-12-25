// 8단계 "친구와 행복한 잔치"(L08, 99~112일째)의 장면 놀이. 새 틀 없이 찾기(Find)·꾸미기(MyHome) 틀에 그림과 말만 바꿨다.
// 6·9·13일은 문질러 하기(Rub): 노래·손뼉·웃음, 기분, 인사 카드를 고른 다음 친구나 인형 얼굴, 창문을 문지르면 바뀐다.
// 2·7·10·12일은 역할놀이(Talk): 친구와 말을 주고받고 물건을 건넨다.
// 1일은 자리에 놓기(Place): 친구를 끌어 이모·삼촌·사촌에게 데려가 "This is my aunt." 하고 소개한다.
// 3일은 세어 담기(Count): 들리는 수만큼 초를 끌어다 탁자 위 케이크에 꽂고 종을 친다.
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look9.tsx.
// 7일째의 "Do you like cake?"에는 맞고 틀린 답이 없다. 낱말 like 를 찾으면 된다.
import type { ReactNode } from 'react'
import type { SceneProps } from './kit'
import { Count, Find, countN, findN, type CountCfg, type FindCfg } from './Days'
import { MyHome, Place, placeN, type HomeCfg, type PlaceCfg } from './Days2'
import { Rub, type RubCfg } from './Days5'
import { Talk, type TalkCfg } from './Talk'
import { BDAY, FEAST, GREET, JOIN, KIN, MANNERS, MOOD, MUSIC, REVIEW1, REVIEW2, REVIEW3, CANDLES, HEARTS, SHARE } from './look9'

type Line = [string, string]
const MEET8 = (ko: string, en: string): Line => [ko + ' 하나씩 눌러 봐.', en + ' Tap each one.']
const LISTEN: Line = ['잘 듣고, 찾아 줘!', 'Listen, and find it!']
const SHELF: Line = ['선반에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it on the shelf! Listen and find."]
const MY: Record<string, string> = { aunt: 'This is my aunt.', uncle: 'This is my uncle.', cousin: 'This is my cousin.' }
const FUN: Record<string, string> = { birthday: 'Happy birthday!', party: "It's a birthday party.", gift: 'A gift for you!', candle: 'I see a candle.', balloon: 'I see a balloon.', invitation: "It's an invitation.", music: 'I like music.', song: 'Sing a song.', drum: 'Play the drum.' }
const LETS: Record<string, string> = { sing: "Let's sing.", clap: "Let's clap.", laugh: "Let's laugh.", love: 'I love you.', like: 'I like cake.', need: 'I need water.', help: 'Can I help you?', share: "Let's share.", wait: 'Please wait.' }
const FEEL: Record<string, string> = { tired: 'I am tired.', excited: 'I am excited.', surprised: 'I am surprised.' }
const NICE: Record<string, string> = { sorry: "I'm sorry.", excuse_me: 'Excuse me.', you_re_welcome: "You're welcome.", good_morning: 'Good morning!', good_afternoon: 'Good afternoon!', good_night: 'Good night!' }
const ALL = { ...MY, ...FUN, ...LETS, ...FEEL, ...NICE }
const FIND: Record<string, FindCfg> = {
  L08D04: { look: REVIEW1, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L08D05: { look: MUSIC, meet: true, tray: true, line: FUN, asks: ['drum', 'song', 'music'], sentence: { s: 'I like music.', w: 'music' }, say: { meet: MEET8('음악회가 열렸어!', "It's a music show!"), ask: LISTEN, sent: ['무엇을 좋아할까? 맞는 것을 눌러 줘!', 'What do you like? Tap the right one.'] } },
  L08D08: { look: REVIEW2, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L08D11: { look: REVIEW3, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
}
const RUB_FREE: Line = ['다 했어! 마음대로 골라서 문질러 봐. 다 놀면 초록 단추를 눌러.', 'All done! Pick and rub as you like. Tap the green button when you finish.']
const RUB: Record<string, RubCfg> = {
  L08D13: { look: GREET, words: ['good_morning', 'good_afternoon', 'good_night'], asks: ['good_morning', 'good_afternoon', 'good_night'], line: NICE, sentence: { s: 'Good morning, friends!', w: 'good_morning' }, say: { ask: ['창문 하늘을 바꿔 보자! 들리는 인사를 고른 다음, 창문을 쓱쓱 문질러 봐.', "Let's change the sky! Pick the hello you hear, then rub the window."], free: RUB_FREE } },
  L08D06: { look: JOIN, words: ['sing', 'clap', 'laugh'], asks: ['sing', 'clap', 'laugh'], line: LETS, sentence: { s: "Let's sing.", w: 'sing' }, say: { ask: ['친구와 같이 놀자! 들리는 것을 고른 다음, 친구를 쓱쓱 문질러 봐.', "Let's play with our friend! Pick the one you hear, then rub our friend."], free: RUB_FREE } },
  L08D09: { look: MOOD, words: ['tired', 'excited', 'surprised'], asks: ['excited', 'tired', 'surprised'], line: FEEL, sentence: { s: 'I am excited.', w: 'excited' }, say: { ask: ['인형 얼굴을 바꿔 보자! 들리는 기분을 고른 다음, 얼굴을 쓱쓱 문질러 봐.', "Let's change the doll's face! Pick the feeling you hear, then rub the face."], free: RUB_FREE } },
}
const PARTY: Record<string, string> = { birthday: 'Happy birthday!', candle: 'I see a candle.', gift: 'A gift for you!', balloon: 'I see a balloon.', drum: "Let's sing." }
const MINE: HomeCfg = { look: FEAST, line: (w) => PARTY[w], say: [['생일 잔치를 차리자! 아래 그림을 눌러서 놓아 봐.', "Let's set up a birthday party! Tap the pictures below to put them in."], ['멋진 잔치야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a lovely party! Drag things to move them. Tap the green button when you finish.']] }
const COUNT: Record<string, CountCfg> = {
  L08D03: { look: CANDLES, noun: 'candle', words: ['candle', 'balloon', 'invitation'], orders: [{ n: 3 }, { n: 5 }, { n: 4 }], cheer: 'Happy birthday!', sentence: { s: 'A candle for the cake.', w: 'candle', n: 1 },
    say: { meet: MEET8('잔치에 쓸 것들이야!', 'Things for the party!'), ask: ['생일 케이크를 꾸미자! 들리는 만큼 초를 케이크에 꽂고 종을 쳐 줘.', "Let's make a birthday cake! Put that many candles on the cake, then ring the bell."], sent: ['케이크에 무엇이 있을까? 맞는 것을 눌러 줘!', 'What is on the cake? Tap the right one.'] } },
}
const PLACE: Record<string, PlaceCfg> = {
  L08D01: { look: KIN, words: ['aunt', 'uncle', 'cousin'], asks: ['uncle', 'aunt', 'cousin'], line: MY, sentence: { s: 'This is my cousin.', w: 'cousin' }, say: { ask: ['친구를 끌어서, 들리는 사람에게 데려가 줘!', 'Drag your friend to the person you hear!'], sent: ['누구일까? 맞는 말을 눌러 줘!', 'Who is it? Tap the right word.'] } },
}
const TALK: Record<string, TalkCfg> = {
  L08D02: { look: BDAY, words: ['birthday', 'gift', 'party'], line: FUN, sentence: { s: "It's a birthday party.", w: 'party' }, free: ['다 했어! 마음대로 말하고 건네 봐. 다 놀면 초록 단추를 눌러.', 'All done! Talk and give things as you like. Tap the green button when you finish.'], turns: [
    { w: 'birthday', pre: 'friend', ko: ['오늘은 친구 생일이야! 친구를 톡 치고 "생일 축하해" 하고 말해 줘.', "It's your friend's birthday! Tap your friend, then say happy birthday."], reply: 'Thank you!' },
    { w: 'gift', ko: ['선물을 주자! "선물이야" 하고 말한 다음, 선물을 친구에게 건네줘.', "Let's give a gift! Say it, then give the gift to your friend."], reply: 'Wow!', post: 'gift', thanks: 'Thank you!' },
    { w: 'party', cue: 'What is this?', ko: ['친구가 이게 뭐냐고 물어. "생일 잔치야" 하고 말해 줘.', 'Your friend asks what this is. Say it is a birthday party.'], reply: 'Yay! A party!' },
  ] },
  L08D10: { look: SHARE, words: ['share', 'wait', 'help'], line: LETS, sentence: { s: 'Can I help you?', w: 'help' }, free: ['다 했어! 마음대로 말하고 건네 봐. 다 놀면 초록 단추를 눌러.', 'All done! Talk and give things as you like. Tap the green button when you finish.'], turns: [
    { w: 'share', ko: ['과자가 하나 있어. 친구에게 "같이 먹자" 하고 말해 볼까?', 'There is one cookie. Ask your friend to share it.'], reply: "Yes, let's share!", post: 'cookie', thanks: 'Thank you!' },
    { w: 'wait', cue: 'Can I have the ball?', ko: ['친구가 공을 갖고 싶대. "조금만 기다려" 하고 말해 볼까?', 'Your friend wants the ball. Ask your friend to wait.'], reply: 'Okay!', post: 'ball', thanks: 'Thank you!' },
    { w: 'help', cue: 'Oh no, my book!', ko: ['친구가 책을 떨어뜨렸어! "도와줄까?" 하고 말해 볼까?', 'Your friend dropped a book! Ask if you can help.'], reply: 'Yes, please!', post: 'book', thanks: 'Thank you!' },
  ] },
  L08D07: { look: HEARTS, words: ['like', 'need', 'love'], line: LETS, sentence: { s: 'Do you like cake?', w: 'like' }, free: ['다 했어! 마음대로 말하고 건네 봐. 다 놀면 초록 단추를 눌러.', 'All done! Talk and give things as you like. Tap the green button when you finish.'], turns: [
    { w: 'like', cue: 'Do you like cake?', ko: ['친구가 케이크를 좋아하냐고 물어. "좋아해" 하고 말해 볼까?', 'Your friend asks about cake. Say you like it.'], reply: 'Me too!', post: 'cake', thanks: 'Thank you!' },
    { w: 'need', cue: 'Are you thirsty?', ko: ['친구가 목마르냐고 물어. "물이 필요해" 하고 말해 볼까?', 'Your friend asks if you are thirsty. Say you need water.'], reply: 'Here you go!' },
    { w: 'love', pre: 'friend', ko: ['친구를 톡 안아 주고 "사랑해" 하고 말해 볼까?', 'Give your friend a hug, then say I love you.'], reply: 'I love you, too!' },
  ] },
  L08D12: { look: MANNERS, words: ['excuse_me', 'you_re_welcome', 'sorry'], line: NICE, sentence: { s: "I'm sorry.", w: 'sorry' }, free: ['다 했어! 마음대로 말하고 건네 봐. 다 놀면 초록 단추를 눌러.', 'All done! Talk and give things as you like. Tap the green button when you finish.'], turns: [
    { w: 'excuse_me', pre: 'friend', ko: ['친구가 바빠 보여. 친구를 톡 치고 "실례합니다" 하고 말해 볼까?', 'Your friend looks busy. Tap your friend, then say excuse me.'], reply: 'Yes?' },
    { w: 'you_re_welcome', pre: 'gift', cue: 'Thank you!', ko: ['선물을 친구에게 끌어다 줘. 친구가 고맙다고 하면 "천만에요" 하고 말해 줘.', 'Drag the gift to your friend. Then answer your friend.'], reply: 'I love it!' },
    { w: 'sorry', pre: 'ball', cue: 'Oh!', ko: ['공을 친구에게 굴려 봐. 친구가 깜짝 놀라면 "미안해" 하고 말해 줘.', 'Roll the ball to your friend. If your friend is surprised, say sorry.'], reply: "That's okay!" },
  ] },
}
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 8단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE8: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(RUB).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Rub {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(COUNT).map(([d, cfg]) => [d, scene(countN(cfg), cfg.look.cls, (p) => <Count {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(PLACE).map(([d, cfg]) => [d, scene(placeN(cfg), 'room', (p) => <Place {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(TALK).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Talk {...p} cfg={cfg} />)])),
  L08D14: scene(2, 'room', (p) => <MyHome {...p} cfg={MINE} />),
}
