// 3단계 "꼬마 요리사"(L03, 29~42일째)의 장면 놀이. 찾기(Find)·자리에 놓기(Place)·꾸미기(MyHome) 틀을 다시 쓰고, 새 틀 둘을 더했다:
//  요리하기(Cook): 우유를 그릇에 끌어다 붓고, 거품기·숟가락을 골라 그릇을 문질러 섞고 젓는다 (12일)
//  먹여 주기(Feed): 친구에게 먹을 것·마실 것을 끌어다 준다. 친구가 먹고 싶은 것을 말하면 그것을 준다 (13일)
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look4.tsx.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { shout } from './data'
import { PICS } from './pics'
import { Slot, Thing, useAsk, useLater, useStep, useTell, type SceneProps } from './kit'
import { Chips, Find, findN, type FindCfg } from './Days'
import { MEET, MyHome, Place, WHAT, placeN, useHop, useMeet, type HomeCfg, type PlaceCfg } from './Days2'
import { BASIC, COOK, DISH, DRINK, FEED, FRUIT, MEAL, REVIEW1, REVIEW2, REVIEW3, STALL, SWEET, TOOLS, VEG } from './look4'
import './days3.css'

type Line = [string, string]

/* ───────── 요리하기 (12일째: mix · pour · stir) ─────────
   0 낱말 셋 눌러 보기 → 1 "Pour the milk." 우유를 그릇에 끌어다 붓기 → 2 "Mix the eggs." 거품기를 골라 그릇을 문지르기 → 3 "Stir!" 숟가락을 골라 문지르기 → 4 문장 "Mix the eggs." → 5 마음대로
   다른 도구를 골라도 꾸중 없이 그 이름을 들려주고 다시 묻는다 */
const COOK_W = ['pour', 'mix', 'stir'], COOK_LINE: Record<string, string> = { pour: 'Pour the milk.', mix: 'Mix the eggs.', stir: 'Stir, stir, stir!' }
function Cook({ i, next }: SceneProps) {
  const L = COOK, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), { seen, meet } = useMeet(COOK_W, step, i === 0), { hop, bump } = useHop()
  const [poured, setPoured] = useState(i >= 2), [tool, setTool] = useState(''), [spin, setSpin] = useState(0), [full, setFull] = useState(false), len = useRef(0)
  const stepWord = i >= 1 && i <= 3 ? COOK_W[i - 1] : '', rubbing = (i === 2 || i === 3) && tool === stepWord, free = i === 5
  const want = i >= 1 && i <= 3 && !rubbing ? stepWord : i === 4 && !full ? 'mix' : null, line = COOK_LINE[i === 4 ? 'mix' : stepWord || 'pour']
  const ask = useAsk(busy ? null : want, () => sayEn(line))
  useEffect(() => {
    len.current = 0; if (i === 2 || i === 3) setTool('')
    if (i === 0) tell(...MEET)
    if (i === 1) tell('반죽을 만들자! 잘 듣고, 우유를 그릇에 끌어다 부어 줘.', "Let's make batter! Listen, and drag the milk to the bowl.", line)
    if (i === 2) tell('들리는 도구를 고른 다음, 그릇을 쓱쓱 문질러 봐!', 'Pick the tool you hear, then rub the bowl!', line)
    if (i === 3) later(() => sayEn(line), 500)
    if (i === 4) tell('빈자리에 맞는 말을 눌러 줘!', 'Tap the right word.', line)
    if (i === 5) tell('다 했어! 마음대로 붓고 섞어 봐. 다 놀면 초록 단추를 눌러.', 'All done! Pour and mix as you like. Tap the green button when you finish.')
  }, [i])
  const pour = () => {
    if (busy) return
    if (i === 1) { if (ask.pick('pour')) { setPoured(true); bump('bowl'); sayEn(line); step(2400) } return }
    if (free) { setPoured(true); bump('bowl'); sfx.pop(); sayEn('Pour!') } else if (want) ask.pick('pour'); else sfx.tap()
  }
  const pick = (w: string) => {
    if (w === 'pour') return pour()
    if (busy) return
    if (want) { if (ask.pick(w)) { setTool(w); bump(w); sayEn(shout(w)) } return }
    sfx.tap(); bump(w); sayEn(shout(w)); if (free) setTool(w)
  }
  /** 고른 도구로 그릇을 문지르면 반죽이 돈다. 2·3칸에서는 그릇 가로의 한 배 반쯤 문지르면 다음 칸으로 */
  const rub = (d: number) => {
    if (busy || !(rubbing || (free && tool))) return
    setSpin((s) => s + d * 2.4); len.current += d
    if (rubbing && len.current >= 150) { sfx.twinkle(); sayEn(shout(stepWord)); step(1800) }
  }
  const chip = (w: string) => {
    if (i === 0) return meet(w)
    if (busy) return
    if (i === 4 && !full) { if (ask.pick(w)) { setFull(true); sayEn(line); step(2800) } return }
    sfx.tap(); sayEn(shout(w))
  }
  const near = (px: number, py: number) => Math.abs(px - L.bowl.x) < L.bowl.w * 0.55 && Math.abs(py - L.bowl.y) < L.bowl.w * 0.7
  return <>
    <div className="slay2">{L.bg}
    {L.deco.map((d, k) => <div key={k} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
    <Thing id="bowl" x={L.bowl.x} y={L.bowl.y} w={L.bowl.w} z={20} label="반죽 그릇" cls={`scook ${rubbing && !busy ? 'ready' : ''}`} onTap={() => sfx.tap()} onRub={rub}>
      <span key={hop.bowl ?? 0} className={hop.bowl ? 'shop' : ''}><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#f8b8cc" /><circle cx="50" cy="50" r="38" fill={poured ? '#fff3c4' : '#fffaf0'} />
        <g transform={`rotate(${spin} 50 50)`}>{poured && <path d="M50 22c16 0 26 12 26 26s-12 22-24 20-18-12-16-22 12-14 20-10" fill="none" stroke="#ffd98a" strokeWidth="5" strokeLinecap="round" />}<circle cx="38" cy="42" r="7" fill="#ffc94d" /><circle cx="60" cy="58" r="7" fill="#ffc94d" /></g></svg></span></Thing>
    {L.tools.map((t) => <Thing key={t.w} id={t.w} x={t.x} y={t.y} w={t.size} z={40} label={t.name} drag={t.w === 'pour' && (i === 1 || free)} cls={`${ask.no === t.w ? 'no' : ''} ${ask.hint === t.w ? 'want' : ''} ${tool === t.w ? 'pick' : ''}`} onTap={() => pick(t.w)} onDrop={(px, py) => { if (near(px, py)) pour(); else sfx.pop() }}><span key={hop[t.w] ?? 0} className={hop[t.w] ? 'shop' : ''}>{t.pic}</span></Thing>)}</div>
    {i === 4 && <Slot s={line} w="mix" pic={full ? PICS.mix : null} />}
    <Chips words={COOK_W} cls={(w) => `${i === 4 && ask.no === w ? 'no' : ''} ${i === 4 && ask.hint === w ? 'want' : ''} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />
  </>
}

/* ───────── 먹여 주기 (13일째: eat · drink · want) ─────────
   0 낱말 셋 눌러 보기 → 1 "Eat the cookie." 쿠키를 친구에게 → 2 "Drink the water." → 3 친구가 "I want a banana." (생각 풍선에 바나나) → 4 문장 "I want to drink water." → 5 마음대로
   끌어다 주거나 눌러서 준다. 다른 것을 주어도 꾸중 없이 그 말을 들려주고 다시 묻는다 */
const FEED_W = ['eat', 'drink', 'want'], FEED_LINE: Record<string, string> = { eat: 'Eat the cookie.', drink: 'Drink the water.', want: 'I want a banana.' }, FEED_S = 'I want to drink water.'
function Feed({ i, next }: SceneProps) {
  const L = FEED, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), { seen, meet } = useMeet(FEED_W, step, i === 0), { hop, bump } = useHop()
  const [gone, setGone] = useState<string[]>([]), [full, setFull] = useState(false)
  const stepWord = i >= 1 && i <= 3 ? FEED_W[i - 1] : '', want = stepWord || (i === 4 && !full ? 'drink' : null), line = i === 4 ? FEED_S : FEED_LINE[stepWord || 'eat']
  const ask = useAsk(busy ? null : want, () => sayEn(line))
  useEffect(() => {
    setGone([])
    if (i === 0) tell(...MEET)
    if (i === 1) tell('친구에게 간식을 주자! 잘 듣고, 끌어다 줘.', "Let's give our friend a snack! Listen, and drag it over.", line)
    if (i === 2) later(() => sayEn(line), 500)
    if (i === 3) tell('친구가 먹고 싶은 것을 말해. 잘 듣고 가져다줘!', 'Our friend wants something. Listen, and bring it!', line)
    if (i === 4) tell('빈자리에 맞는 말을 눌러 줘!', 'Tap the right word.', line)
    if (i === 5) tell('다 했어! 마음대로 먹여 줘. 다 놀면 초록 단추를 눌러.', 'All done! Feed our friend as you like. Tap the green button when you finish.')
  }, [i])
  const give = (w: string) => {
    if (busy || i === 0 || i === 4) return void sfx.tap()
    if (stepWord) { if (ask.pick(w)) { setGone((g) => [...g, w]); bump('friend'); sayEn(w === 'want' ? 'Thank you!' : shout(w)); step(2400) } return }
    // 마음대로: 주면 친구가 먹고, 조금 뒤 다시 생긴다
    setGone((g) => [...g, w]); bump('friend'); sfx.pop(); sayEn(w === 'drink' ? 'Drink!' : 'Eat!'); later(() => setGone((g) => g.filter((x) => x !== w)), 1800)
  }
  const chip = (w: string) => {
    if (i === 0) return meet(w)
    if (busy) return
    if (i === 4 && !full) { if (ask.pick(w)) { setFull(true); bump('friend'); sayEn(line); step(2800) } return }
    sfx.tap(); sayEn(shout(w))
  }
  const near = (px: number, py: number) => Math.abs(px - L.friend.x) < L.friend.w * 0.8 && Math.abs(py - L.friend.y) < L.friend.w * 1.2
  const wish = L.foods.find((f) => f.w === 'want')!
  return <>
    <div className="slay2">{L.bg}
    {L.deco.map((d, k) => <div key={k} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
    <Thing id="friend" x={L.friend.x} y={L.friend.y} w={L.friend.w} z={10} label="친구" cls="tall" onTap={() => { bump('friend'); sfx.tap() }}><span key={hop.friend ?? 0} className={hop.friend ? 'shop' : ''}>{L.friend.pic}</span></Thing>
    {i === 3 && !gone.includes('want') && <div className="sdeco swish" style={{ left: `${L.friend.x - 13}%`, top: `${L.friend.y - 20}%`, width: '11%', zIndex: 12 }}>{wish.pic}</div>}
    {L.foods.filter((f) => !gone.includes(f.w)).map((f) => <Thing key={f.w} id={f.w} x={f.x} y={f.y} w={f.size} z={40} label={f.name} drag={i >= 1 && i !== 4} cls={`${ask.no === f.w ? 'no' : ''} ${stepWord && ask.hint === f.w ? 'want' : ''}`} onTap={() => give(f.w)} onDrop={(px, py) => { if (near(px, py)) give(f.w); else sfx.pop() }}>{f.pic}</Thing>)}</div>
    {i === 4 && <Slot s={FEED_S} w="drink" pic={full ? PICS.drink : null} />}
    <Chips words={FEED_W} cls={(w) => `${i === 4 && ask.no === w ? 'no' : ''} ${i === 4 && ask.hint === w ? 'want' : ''} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />
  </>
}

/* ───────── 날마다의 차림 ───────── */
const MEET3 = (ko: string, en: string): Line => [ko + ' 하나씩 눌러 봐.', en + ' Tap each one.']
const FIND: Record<string, FindCfg> = {
  L03D01: { look: FRUIT, meet: true, tray: true, asks: ['orange', 'strawberry', 'banana'], sentence: { s: 'I want a banana.', w: 'banana' }, say: { meet: MEET3('과일 가게야!', "It's a fruit shop!"), ask: ['잘 듣고, 과일을 바구니에 담아 줘!', 'Listen, and put the fruit in the basket!'], sent: ['무엇을 먹고 싶을까? 맞는 것을 눌러 줘!', 'What do you want? Tap the right one.'] } },
  L03D02: { look: VEG, meet: true, tray: true, asks: ['tomato', 'corn', 'carrot'], sentence: { s: 'I see a carrot.', w: 'carrot' }, say: { meet: ['텃밭이야! 잎을 눌러서 채소를 찾아봐.', "It's a garden! Tap the leaves to find the vegetables."], ask: ['잘 듣고, 채소를 찾아 줘!', 'Listen, and find the vegetable!'], sent: ['무엇이 보일까? 맞는 것을 눌러 줘!', 'What do you see? Tap the right one.'] } },
  L03D03: { look: DRINK, meet: true, tray: true, asks: ['water', 'juice', 'milk'], sentence: { s: 'I want some milk.', w: 'milk' }, say: { meet: MEET3('마실 것이 셋 있어!', 'Three drinks!'), ask: ['잘 듣고, 탁자에 올려 줘!', 'Listen, and put it on the table!'], sent: ['무엇을 마시고 싶을까? 맞는 것을 눌러 줘!', 'What do you want to drink? Tap the right one.'] } },
  L03D04: { look: REVIEW1, meet: false, asks: 5, say: { ask: ['가게에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it in the shop! Listen and find."] } },
  L03D05: { look: BASIC, meet: true, tray: true, asks: ['bread', 'cheese', 'egg'], sentence: { s: 'I like cheese.', w: 'cheese' }, say: { meet: MEET3('샌드위치 재료야!', 'Things for a sandwich!'), ask: ['샌드위치를 만들자! 잘 듣고, 접시에 올려 줘.', "Let's make a sandwich! Listen, and put it on the plate."], sent: ['무엇을 좋아할까? 맞는 것을 눌러 줘!', 'What do you like? Tap the right one.'] } },
  L03D06: { look: SWEET, meet: true, tray: true, asks: ['cookie', 'ice_cream', 'cake'], sentence: { s: 'I want a cake.', w: 'cake' }, say: { meet: MEET3('달콤한 가게야!', "It's a sweet shop!"), ask: ['잘 듣고, 탁자에 올려 줘!', 'Listen, and put it on the table!'], sent: ['무엇을 먹고 싶을까? 맞는 것을 눌러 줘!', 'What do you want? Tap the right one.'] } },
  L03D07: { look: MEAL, meet: true, tray: true, asks: ['rice', 'sandwich', 'soup'], sentence: { s: 'I like soup.', w: 'soup' }, say: { meet: MEET3('밥 먹을 시간이야!', "It's time to eat!"), ask: ['상을 차리자! 잘 듣고, 탁자에 올려 줘.', "Let's set the table! Listen, and put it on the table."], sent: ['무엇을 좋아할까? 맞는 것을 눌러 줘!', 'What do you like? Tap the right one.'] } },
  L03D08: { look: REVIEW2, meet: false, asks: 5, say: { ask: ['부엌에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it in the kitchen! Listen and find."] } },
  L03D10: { look: TOOLS, meet: true, tray: true, asks: ['oven', 'fork', 'pan'], sentence: { s: 'This is a pan.', w: 'pan' }, say: { meet: MEET3('장난감 부엌이야!', "It's a toy kitchen!"), ask: ['잘 듣고, 부엌에서 찾아 줘!', 'Listen, and find it in the kitchen!'], sent: WHAT } },
  L03D11: { look: REVIEW3, meet: false, asks: 5, say: { ask: ['부엌에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it in the kitchen! Listen and find."] } },
}
const PLACE: Record<string, PlaceCfg> = {
  L03D09: { look: DISH, words: ['bowl', 'plate', 'spoon'], asks: ['plate', 'bowl', 'spoon'], line: { bowl: 'Put the egg in the bowl.', plate: 'Put the egg on the plate.', spoon: 'Put the egg on the spoon.' }, sentence: { s: 'Put the egg in the bowl.', w: 'bowl' }, say: { ask: ['달걀을 끌어서, 들리는 곳에 놓아 줘!', 'Drag the egg, and put it where you hear!'], sent: ['달걀을 어디에 놓을까? 맞는 것을 눌러 줘!', 'Where does the egg go? Tap the right one.'] } },
}
const WANT: Record<string, string> = { cake: 'I want a cake.', cookie: 'I want a cookie.', ice_cream: 'I want ice cream.', sandwich: 'I want a sandwich.', juice: 'I want some juice.', banana: 'I want a banana.' }
const SHOP: HomeCfg = { look: STALL, line: (w) => WANT[w], say: [['내 간식 가게야! 아래 그림을 눌러서 손님 상을 차려 봐.', "It's your snack shop! Tap the pictures below to set the table."], ['맛있겠다! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'Yummy! Drag things to move them. Tap the green button when you finish.']] }
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 3단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE3: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(PLACE).map(([d, cfg]) => [d, scene(placeN(cfg), 'room', (p) => <Place {...p} cfg={cfg} />)])),
  L03D12: scene(6, 'room', Cook), L03D13: scene(6, 'room', Feed), L03D14: scene(2, 'room', (p) => <MyHome {...p} cfg={SHOP} />),
}
