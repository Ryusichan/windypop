// 10단계 "내 영어 세상"(L10, 127~140일째)의 장면 놀이. 새 틀 없이 찾기(Find)·꾸미기(MyHome) 틀에 그림과 말만 바꿨다.
// 1·3일은 자리에 놓기(Place): 친구를 끌어 가게·시장·빵집으로 데려가고, 의사·소방관·운전사에게 소개한다. 5일은 역할놀이(Talk): 과일 가게에서 원하는 과일을 말하고 바구니에 담는다. 2·10·12일은 문질러 하기(Rub): 카드를 고른 다음 친구나 토끼, 강아지를 문지르면 바뀐다. 7·9일은 순서 맞추기(Order): 케이크 만들기·소풍 준비 카드를 이야기판에 차례대로 놓는다.
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look11.tsx.
import type { ReactNode } from 'react'
import type { SceneProps } from './kit'
import { Find, findN, type FindCfg } from './Days'
import { MyHome, Place, WHAT, placeN, type HomeCfg, type PlaceCfg } from './Days2'
import { Rub, type RubCfg } from './Days5'
import { Order, type OrderCfg } from './Order'
import { Talk, type TalkCfg } from './Talk'
import { ACTSORDER, CARE, FRUITSHOP, JOBS1, JOBS2, MYPICNIC, OUTING, PICK, READYORDER, REVIEW1, REVIEW2, REVIEW3, SHOPS, SPEED } from './look11'

type Line = [string, string]
const MEET = (ko: string, en: string): Line => [ko + ' 하나씩 눌러 봐.', en + ' Tap each one.']
const LISTEN: Line = ['잘 듣고, 찾아 줘!', 'Listen, and find it!']
const SHELF: Line = ['선반에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it on the shelf! Listen and find."]
const PLACE: Record<string, string> = { shop: "Let's go to the shop.", market: "Let's go to the market.", bakery: "Let's go to the bakery." }
const JOB: Record<string, string> = { farmer: 'I am a farmer.', chef: 'I am a chef.', artist: 'I am an artist.', doctor: 'This is a doctor.', firefighter: 'This is a firefighter.', driver: 'This is a driver.' }
const WANT: Record<string, string> = { lemon: 'I want a lemon.', grape: 'I want a grape.', peach: 'I want a peach.', picnic: "Let's have a picnic.", basket: 'I have a basket.', blanket: 'I have a blanket.', cake: 'Make a cake.' }
const DO: Record<string, string> = { choose: 'Choose one.', make: 'Make a cake.', give: 'Give it to me, please.', carry: 'Carry the bag.', pack: 'Pack the basket.', visit: "Let's visit a friend." }
const HOW: Record<string, string> = { fast: 'The rabbit is fast.', slow: 'The turtle is slow.', quiet: 'The cat is quiet.', loud: 'The drum is loud.', gentle: 'Be gentle with the puppy.', careful: 'Be careful.', favorite: 'My favorite color is pink.', different: 'They are different.', same: 'They are the same.' }
const ALL = { ...PLACE, ...JOB, ...WANT, ...DO, ...HOW }
const FIND: Record<string, FindCfg> = {
  L10D04: { look: REVIEW1, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L10D08: { look: REVIEW2, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L10D11: { look: REVIEW3, meet: false, asks: 5, line: ALL, say: { ask: SHELF } },
  L10D13: { look: PICK, meet: true, tray: true, line: HOW, asks: ['same', 'different', 'favorite'], sentence: { s: 'My favorite color is pink.', w: 'favorite' }, say: { meet: MEET('내가 고르는 말이야!', 'Words for my choice!'), ask: LISTEN, sent: WHAT } },
}
const RUB: Record<string, RubCfg> = {
  L10D02: { look: JOBS1, words: ['farmer', 'chef', 'artist'], asks: ['artist', 'farmer', 'chef'], line: JOB, sentence: { s: 'I am a chef.', w: 'chef' }, say: { ask: ['친구가 일하는 사람 놀이를 해! 들리는 것을 고른 다음, 친구를 쓱쓱 문질러 봐.', "Our friend plays jobs! Pick the one you hear, then rub our friend."], free: ['다 했어! 마음대로 골라서 문질러 봐. 다 놀면 초록 단추를 눌러.', 'All done! Pick and rub as you like. Tap the green button when you finish.'] } },
  L10D10: { look: SPEED, words: ['fast', 'slow', 'quiet'], asks: ['slow', 'quiet', 'fast'], line: { fast: 'The rabbit is fast.', slow: 'The rabbit is slow.', quiet: 'The rabbit is quiet.' }, sentence: { s: 'The rabbit is fast.', w: 'fast' }, say: { ask: ['토끼와 놀자! 들리는 것을 고른 다음, 토끼를 쓱쓱 문질러 봐.', "Let's play with the rabbit! Pick the one you hear, then rub the rabbit."], free: ['다 했어! 마음대로 골라서 문질러 봐. 다 놀면 초록 단추를 눌러.', 'All done! Pick and rub as you like. Tap the green button when you finish.'] } },
  L10D12: { look: CARE, words: ['loud', 'gentle', 'careful'], asks: ['gentle', 'loud', 'careful'], line: { loud: 'The puppy is loud.', gentle: 'Be gentle with the puppy.', careful: 'Be careful.' }, sentence: { s: 'Be gentle with the puppy.', w: 'gentle' }, say: { ask: ['강아지와 놀자! 들리는 것을 고른 다음, 강아지를 쓱쓱 문질러 봐.', "Let's play with the puppy! Pick the one you hear, then rub the puppy."], free: ['다 했어! 마음대로 골라서 문질러 봐. 다 놀면 초록 단추를 눌러.', 'All done! Pick and rub as you like. Tap the green button when you finish.'] } },
}
const ORDER: Record<string, OrderCfg> = {
  L10D07: { look: ACTSORDER, words: ['choose', 'make', 'give'], line: { choose: 'First, choose a fruit.', make: 'Next, make a cake.', give: 'Last, give it to a friend.' }, sentence: { s: 'Make a cake.', w: 'make' }, say: { ask: ['케이크 만드는 차례를 맞춰 보자! 잘 듣고, 맞는 카드를 반짝이는 칸에 끌어다 놓아 줘.', "Let's put the cake story in order! Listen, and drag the card to the shining box."], free: ['다 했어! 카드를 마음대로 바꿔 놓아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Move the cards as you like. Tap the green button when you finish.'] } },
  L10D09: { look: READYORDER, words: ['pack', 'carry', 'visit'], line: { pack: 'First, pack the basket.', carry: 'Next, carry the basket.', visit: 'Last, visit a friend.' }, sentence: { s: 'Pack the basket.', w: 'pack' }, say: { ask: ['이야기 차례를 맞춰 보자! 잘 듣고, 맞는 카드를 반짝이는 칸에 끌어다 놓아 줘.', "Let's put the story in order! Listen, and drag the card to the shining box."], free: ['다 했어! 카드를 마음대로 바꿔 놓아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Move the cards as you like. Tap the green button when you finish.'] } },
}
const SHOP = (w: string, ko: string): TalkCfg['turns'][number] => ({ w, cue: 'What do you want?', ko: [`가게 친구가 무엇을 원하냐고 물어. "${ko} 주세요" 하고 말한 다음, 바구니에 담아 줘.`, `The shopkeeper asks what you want. Say it, then put it in your basket.`], reply: 'Here you go!', post: w, thanks: 'Enjoy!' })
const TALK: Record<string, TalkCfg> = {
  L10D06: { look: OUTING, words: ['picnic', 'basket', 'blanket'], line: WANT, sentence: { s: "Let's have a picnic.", w: 'picnic' }, free: ['다 했어! 마음대로 말하고 건네 봐. 다 놀면 초록 단추를 눌러.', 'All done! Talk and give things as you like. Tap the green button when you finish.'], turns: [
    { w: 'picnic', cue: 'What shall we do?', ko: ['친구가 뭐 하고 놀지 물어. "소풍 가자" 하고 말해 줘.', 'Your friend asks what to do. Say a picnic!'], reply: 'Yay! A picnic!' },
    { w: 'basket', cue: 'Do you have a basket?', ko: ['친구가 바구니가 있냐고 물어. "바구니 있어" 하고 말한 다음, 바구니를 건네줘.', 'Your friend asks for a basket. Say you have one, then give it.'], reply: 'Great!', post: 'basket', thanks: 'Thank you!' },
    { w: 'blanket', cue: 'Do you have a blanket?', ko: ['친구가 담요가 있냐고 물어. "담요 있어" 하고 말한 다음, 담요를 건네줘.', 'Your friend asks for a blanket. Say you have one, then give it.'], reply: 'Great!', post: 'blanket', thanks: 'Thank you!' },
  ] },
  L10D05: { look: FRUITSHOP, words: ['grape', 'lemon', 'peach'], line: WANT, sentence: { s: 'I want a peach.', w: 'peach' }, free: ['다 했어! 마음대로 말하고 바구니에 담아 봐. 다 놀면 초록 단추를 눌러.', 'All done! Talk and fill your basket as you like. Tap the green button when you finish.'],
    turns: [SHOP('grape', '포도'), SHOP('lemon', '레몬'), SHOP('peach', '복숭아')] },
}
const PLACES: Record<string, PlaceCfg> = {
  L10D03: { look: JOBS2, words: ['doctor', 'firefighter', 'driver'], asks: ['firefighter', 'doctor', 'driver'], line: JOB, sentence: { s: 'This is a driver.', w: 'driver' }, say: { ask: ['친구를 끌어서, 들리는 사람에게 데려가 줘!', 'Drag your friend to the person you hear!'], sent: ['누구일까? 맞는 말을 눌러 줘!', 'Who is it? Tap the right word.'] } },
  L10D01: { look: SHOPS, words: ['market', 'shop', 'bakery'], asks: ['market', 'shop', 'bakery'], line: PLACE, sentence: { s: "Let's go to the bakery.", w: 'bakery' }, say: { ask: ['친구를 끌어서, 들리는 곳으로 데려가 줘!', 'Drag your friend to the place you hear!'], sent: ['어디로 갈까? 맞는 말을 눌러 줘!', 'Where do we go? Tap the right word.'] } },
}
const MINE: HomeCfg = { look: MYPICNIC, line: (w) => WANT[w], say: [['소풍을 차리자! 아래 그림을 눌러서 담요 위에 놓아 봐.', "Let's set up a picnic! Tap the pictures below to put them on the blanket."], ['멋진 소풍이야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a lovely picnic! Drag things to move them. Tap the green button when you finish.']] }
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 10단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE10: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(RUB).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Rub {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(TALK).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Talk {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(ORDER).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Order {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(PLACES).map(([d, cfg]) => [d, scene(placeN(cfg), 'room', (p) => <Place {...p} cfg={cfg} />)])),
  L10D14: scene(2, 'room', (p) => <MyHome {...p} cfg={MINE} />),
}
