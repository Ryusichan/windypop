// 9단계 "영어로 떠나는 모험"(L09, 113~126일째)의 장면 놀이. 새 틀 없이 찾기(Find)·꾸미기(MyHome) 틀에 그림과 말만 바꿨다.
// 1·2·3·5일은 자리에 놓기(Place): 5일은 지도를 줍고 길을 따라 마을로 간다.
// 1·2·3일: 친구를 끌어 산·강·숲, 바닷가·바다·섬으로 데려가고, 버스·기차·배에 태운다. 13일은 순서 맞추기(Order): 이야기 쓰기·읽기·들려주기 카드.
// 12일은 역할놀이(Talk): 친구에게 "Wash before you eat."처럼 앞뒤 차례를 말해 주고 비누·공을 건넨다.
// 6·7·9일도 자리에 놓기: 강아지를 끌어 길을 따라가고, 친구에게 오고·공을 가져오고·집으로 가고, 이야기 카드를 첫째·다음·마지막 자리에 놓는다.
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look10.tsx.
// 10일째의 lost 는 낱말로만 만난다. 길을 잃어 무섭거나 불안한 장면은 만들지 않는다.
import type { ReactNode } from 'react'
import type { SceneProps } from './kit'
import { Find, findN, type FindCfg } from './Days'
import { MyHome, Place, WHAT, placeN, type HomeCfg, type PlaceCfg } from './Days2'
import { Order, type OrderCfg } from './Order'
import { Talk, type TalkCfg } from './Talk'
import { MOVES, ORDER, REVIEW1, REVIEW2, REVIEW3, RIDES, SEQ, SHORE, STATE, STORY, TRAIL, TRIP, WAYS, WILD } from './look10'

type Line = [string, string]
const MEET = (ko: string, en: string): Line => [ko + ' 하나씩 눌러 봐.', en + ' Tap each one.']
const LISTEN: Line = ['잘 듣고, 찾아 줘!', 'Listen, and find it!'], SEE: Line = ['무엇이 보일까? 맞는 것을 눌러 줘!', 'What do you see? Tap the right one.']
const SHELF: Line = ['선반에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it on the shelf! Listen and find."]
const WHERE: Line = ['어디로 갈까? 맞는 것을 눌러 줘!', 'Where do we go? Tap the right one.']
const GOTO: Record<string, string> = { forest: "Let's go to the forest.", river: "Let's go to the river.", mountain: "Let's go to the mountain.", beach: "Let's go to the beach.", sea: 'I see the sea.', island: 'I see an island.', town: "Let's go to the town." }
const TAKE: Record<string, string> = { boat: "Let's take the boat.", train: "Let's take the train.", bus: "Let's take the bus.", map: 'I have a map.', road: 'I see a road.' }
const DO: Record<string, string> = { find: 'Find the map.', follow: 'Follow the path.', stop: 'Stop!', go: "Let's go!", come: 'Come here.', bring: 'Bring the book.', read: "Let's read a book.", write: "Let's write.", tell: 'Tell me a story.' }
const WHEN: Record<string, string> = { first: 'First, open the door.', next: 'Next, go to the park.', last: 'Last, say bye.', before: 'Wash before you eat.', after: 'Play after lunch.', then: 'Wash, then play.', lost: 'I am lost.', safe: 'I am safe.', ready: "I'm ready." }
const ALL = { ...GOTO, ...TAKE, ...DO, ...WHEN }
const FIND: Record<string, FindCfg> = {
  L09D04: { look: REVIEW1, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L09D08: { look: REVIEW2, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L09D10: { look: STATE, meet: true, tray: true, line: WHEN, asks: ['safe', 'lost', 'ready'], sentence: { s: "I'm ready.", w: 'ready' }, say: { meet: MEET('모험하는 마음이야!', 'Adventure feelings!'), ask: LISTEN, sent: WHAT } },
  L09D11: { look: REVIEW3, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
}
const PLACE: Record<string, PlaceCfg> = {
  L09D05: { look: WAYS, words: ['map', 'road', 'town'], asks: ['map', 'road', 'town'], line: { map: 'I have a map.', road: 'Walk on the road.', town: "Let's go to the town." }, sentence: { s: 'I have a map.', w: 'map' }, say: { ask: ['친구를 끌어서, 들리는 대로 움직여 줘!', 'Drag your friend and do what you hear!'], sent: ['무엇을 가지고 있을까? 맞는 말을 눌러 줘!', 'What do you have? Tap the right word.'] } },
  L09D01: { look: WILD, words: ['river', 'mountain', 'forest'], asks: ['river', 'mountain', 'forest'], line: GOTO, sentence: { s: "Let's go to the forest.", w: 'forest' }, say: { ask: ['친구를 끌어서, 들리는 곳으로 데려가 줘!', 'Drag your friend to the place you hear!'], sent: WHERE } },
  L09D02: { look: SHORE, words: ['sea', 'beach', 'island'], asks: ['sea', 'beach', 'island'], line: { sea: "Let's go to the sea.", beach: "Let's go to the beach.", island: "Let's go to the island." }, sentence: { s: 'I see an island.', w: 'island' }, say: { ask: ['친구를 끌어서, 들리는 곳으로 데려가 줘!', 'Drag your friend to the place you hear!'], sent: SEE } },
  L09D03: { look: RIDES, words: ['train', 'boat', 'bus'], asks: ['train', 'boat', 'bus'], line: TAKE, sentence: { s: "Let's take the bus.", w: 'bus' }, say: { ask: ['친구를 끌어서, 들리는 탈것에 태워 줘!', 'Drag your friend onto the ride you hear!'], sent: ['무엇을 타고 갈까? 맞는 말을 눌러 줘!', 'What do we ride? Tap the right word.'] } },
  L09D06: { look: TRAIL, words: ['find', 'follow', 'stop'], asks: ['follow', 'stop', 'find'], line: { follow: 'Follow the path.', stop: 'Stop at the sign.', find: 'Find the ball.' }, sentence: { s: 'Follow the path.', w: 'follow' }, say: { ask: ['강아지를 끌어서, 들리는 대로 움직여 줘!', 'Drag the dog and do what you hear!'], sent: ['길을 어떻게 갈까? 맞는 말을 눌러 줘!', 'How do we go on the path? Tap the right word.'] } },
  L09D07: { look: MOVES, words: ['go', 'come', 'bring'], asks: ['come', 'bring', 'go'], line: { come: 'Come here!', bring: 'Bring the ball.', go: 'Go to your house.' }, sentence: { s: 'Come here!', w: 'come' }, say: { ask: ['강아지를 끌어서, 들리는 대로 움직여 줘!', 'Drag the dog and do what you hear!'], sent: ['강아지에게 뭐라고 할까? 맞는 말을 눌러 줘!', 'What do we say to the dog? Tap the right word.'] } },
  L09D09: { look: ORDER, words: ['first', 'next', 'last'], asks: ['last', 'first', 'next'], line: { first: 'Put it first.', next: 'Put it next.', last: 'Put it last.' }, sentence: { s: 'First, open the door.', w: 'first' }, say: { ask: ['이야기 카드를 끌어서, 들리는 자리에 놓아 줘!', 'Drag the story card to the place you hear!'], sent: ['맨 처음은 뭘까? 맞는 말을 눌러 줘!', 'Which one comes first? Tap the right word.'] } },
}
const ORDERS: Record<string, OrderCfg> = {
  L09D13: { look: STORY, words: ['write', 'read', 'tell'], line: { write: 'First, write a story.', read: 'Next, read the story.', tell: 'Last, tell a friend.' }, sentence: { s: "Let's read a book.", w: 'read' }, say: { ask: ['이야기 만드는 차례를 맞춰 보자! 잘 듣고, 맞는 카드를 반짝이는 칸에 끌어다 놓아 줘.', "Let's put the story steps in order! Listen, and drag the card to the shining box."], free: ['다 했어! 카드를 마음대로 바꿔 놓아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Move the cards as you like. Tap the green button when you finish.'] } },
}
const TALK: Record<string, TalkCfg> = {
  L09D12: { look: SEQ, words: ['before', 'after', 'then'], line: WHEN, sentence: { s: 'Wash, then play.', w: 'then' }, free: ['다 했어! 마음대로 말하고 건네 봐. 다 놀면 초록 단추를 눌러.', 'All done! Talk and give things as you like. Tap the green button when you finish.'], turns: [
    { w: 'before', cue: 'Can I eat the cookie?', ko: ['친구가 과자를 먹어도 되냐고 물어. "먹기 전에 손 씻어" 하고 말한 다음, 비누를 건네줘.', 'Your friend wants the cookie. Say wash before you eat, then give the soap.'], reply: 'Okay!', post: 'soap', thanks: 'Clean hands!' },
    { w: 'after', cue: 'Can we play now?', ko: ['친구가 지금 놀자고 해. "점심 먹고 놀자" 하고 말해 줘.', 'Your friend wants to play now. Say play after lunch.'], reply: 'Okay! After lunch!' },
    { w: 'then', cue: 'What do we do?', ko: ['친구가 뭐 할지 물어. "씻고, 그다음 놀자" 하고 말한 다음, 공을 건네줘.', 'Your friend asks what to do. Say wash, then play. Then give the ball.'], reply: 'Yay!', post: 'ball', thanks: 'Thank you!' },
  ] },
}
const MINE: HomeCfg = { look: TRIP, line: (w) => ALL[w], say: [['내 모험 지도를 만들자! 아래 그림을 눌러서 놓아 봐.', "Let's make your adventure map! Tap the pictures below to put them in."], ['멋진 모험이야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a great adventure! Drag things to move them. Tap the green button when you finish.']] }
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 9단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE9: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(PLACE).map(([d, cfg]) => [d, scene(placeN(cfg), 'room', (p) => <Place {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(ORDERS).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Order {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(TALK).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Talk {...p} cfg={cfg} />)])),
  L09D14: scene(2, 'room', (p) => <MyHome {...p} cfg={MINE} />),
}
