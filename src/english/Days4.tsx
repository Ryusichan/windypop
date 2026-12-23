// 4단계 "나의 동물 친구"(L04, 43~56일째)의 장면 놀이. 찾기(Find)·먹여 주기(Feed)·꾸미기(MyHome) 틀을 다시 쓰고, 새 틀 하나를 더했다:
//  돌보기(Care): 밥그릇을 강아지에게 끌어다 주고, 스펀지·빗을 골라 강아지를 문질러 씻기고 빗긴다 (9일)
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look5.tsx.
// 여기 동물은 이야기 속 친구다. 펫 방의 동물이나 그 마음(brain)과는 이어져 있지 않고, 돌보지 않아도 아무 일이 없다.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { shout } from './data'
import { PICS } from './pics'
import { Slot, Thing, useAsk, useLater, useStep, useTell, type SceneProps } from './kit'
import { Chips, Find, findN, type FindCfg } from './Days'
import { MEET, MyHome, useHop, useMeet, type HomeCfg } from './Days2'
import { Feed, type FeedCfg } from './Days3'
import { BODY, CARE, FACE, HIDE, KID, MOVE, PETS, POOL, REST, REVIEW1, REVIEW2, REVIEW3, SHOW, STATE } from './look5'
import './days4.css'

type Line = [string, string]

/* ───────── 돌보기 (9일째: feed · wash · brush) ─────────
   0 낱말 셋 눌러 보기 → 1 "Feed the puppy." 밥그릇을 강아지에게 끌어다 주기 → 2 "Wash the puppy." 스펀지를 골라 강아지를 문지르기 → 3 "Brush the puppy." 빗을 골라 문지르기 → 4 문장 "Brush the puppy." → 5 마음대로
   다른 것을 골라도 꾸중 없이 그 이름을 들려주고 다시 묻는다 */
const CARE_W = ['feed', 'wash', 'brush'], CARE_LINE: Record<string, string> = { feed: 'Feed the puppy.', wash: 'Wash the puppy.', brush: 'Brush the puppy.' }
function Care({ i, next }: SceneProps) {
  const L = CARE, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), { seen, meet } = useMeet(CARE_W, step, i === 0), { hop, bump } = useHop()
  const [tool, setTool] = useState(''), [look, setLook] = useState(''), [full, setFull] = useState(false), len = useRef(0)
  const stepWord = i >= 1 && i <= 3 ? CARE_W[i - 1] : '', rubbing = (i === 2 || i === 3) && tool === stepWord, free = i === 5
  const want = i >= 1 && i <= 3 && !rubbing ? stepWord : i === 4 && !full ? 'brush' : null, line = CARE_LINE[i === 4 ? 'brush' : stepWord || 'feed']
  const ask = useAsk(busy ? null : want, () => sayEn(line))
  useEffect(() => {
    len.current = 0; setLook(''); if (i === 2 || i === 3) setTool('')
    if (i === 0) tell(...MEET)
    if (i === 1) tell('강아지를 돌봐 주자! 잘 듣고, 밥그릇을 강아지에게 끌어다 줘.', "Let's take care of the puppy! Listen, and drag the food to the puppy.", line)
    if (i === 2) tell('들리는 것을 고른 다음, 강아지를 쓱쓱 문질러 봐!', 'Pick the one you hear, then rub the puppy!', line)
    if (i === 3) later(() => sayEn(line), 500)
    if (i === 4) tell('빈자리에 맞는 말을 눌러 줘!', 'Tap the right word.', line)
    if (i === 5) tell('다 했어! 마음대로 돌봐 줘. 다 놀면 초록 단추를 눌러.', 'All done! Take care of the puppy as you like. Tap the green button when you finish.')
  }, [i])
  const feed = () => {
    if (busy) return
    if (i === 1) { if (ask.pick('feed')) { bump('pet'); sayEn(line); step(2400) } return }
    if (free) { bump('pet'); sfx.pop(); sayEn(shout('feed')) } else if (want) ask.pick('feed'); else sfx.tap()
  }
  const pick = (w: string) => {
    if (w === 'feed') return feed()
    if (busy) return
    if (want) { if (ask.pick(w)) { setTool(w); bump(w); sayEn(shout(w)) } return }
    sfx.tap(); bump(w); sayEn(shout(w)); if (free) setTool(w)
  }
  /** 고른 것으로 강아지를 문지르면 거품(씻기)이나 반짝임(빗질)이 생긴다. 2·3칸에서는 강아지 가로의 한 배 반쯤 문지르면 다음 칸으로 */
  const rub = (d: number) => {
    if (busy || !(rubbing || (free && tool))) return
    len.current += d; if (look !== tool) setLook(tool)
    if (rubbing && len.current >= 150) { sfx.twinkle(); sayEn(shout(stepWord)); step(1800) }
  }
  const chip = (w: string) => {
    if (i === 0) return meet(w)
    if (busy) return
    if (i === 4 && !full) { if (ask.pick(w)) { setFull(true); bump('pet'); sayEn(line); step(2800) } return }
    sfx.tap(); sayEn(shout(w))
  }
  const near = (px: number, py: number) => Math.abs(px - L.pet.x) < L.pet.w * 0.6 && Math.abs(py - L.pet.y) < L.pet.w * 0.8
  return <>
    <div className="slay2">{L.bg}
    {L.deco.map((d, k) => <div key={k} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
    <Thing id="pet" x={L.pet.x} y={L.pet.y} w={L.pet.w} z={20} label="강아지" cls={`scook ${rubbing && !busy ? 'ready' : ''}`} onTap={() => { bump('pet'); sfx.tap() }} onRub={rub}>
      <span key={hop.pet ?? 0} className={hop.pet ? 'shop' : ''}>{L.pet.pic}</span>
      {look === 'wash' && <svg className="scare" viewBox="0 0 100 100">{[[24, 30, 9], [42, 20, 7], [66, 26, 10], [80, 44, 7], [20, 56, 7], [38, 70, 9], [62, 74, 8], [78, 66, 6], [50, 44, 6]].map(([x, y, r], k) => <g key={k}><circle cx={x} cy={y} r={r} fill="#fff" opacity=".85" stroke="#bfe6f7" strokeWidth="1.5" /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#e9f7fd" /></g>)}</svg>}
      {look === 'brush' && <svg className="scare" viewBox="0 0 100 100">{[[22, 26, 7], [74, 20, 9], [84, 58, 6], [18, 64, 8], [52, 14, 6], [60, 80, 7]].map(([x, y, r], k) => <path key={k} d={`M${x} ${y - r}q${r * 0.2} ${r * 0.8} ${r} ${r}q${-r * 0.8} ${r * 0.2} ${-r} ${r}q${-r * 0.2} ${-r * 0.8} ${-r} ${-r}q${r * 0.8} ${-r * 0.2} ${r} ${-r}z`} fill="#ffd166" />)}</svg>}
    </Thing>
    {L.tools.map((t) => <Thing key={t.w} id={t.w} x={t.x} y={t.y} w={t.size} z={40} label={t.name} drag={t.w === 'feed' && (i === 1 || free)} cls={`${ask.no === t.w ? 'no' : ''} ${ask.hint === t.w ? 'want' : ''} ${tool === t.w ? 'pick' : ''}`} onTap={() => pick(t.w)} onDrop={(px, py) => { if (near(px, py)) feed(); else sfx.pop() }}><span key={hop[t.w] ?? 0} className={hop[t.w] ? 'shop' : ''}>{t.pic}</span></Thing>)}</div>
    {i === 4 && <Slot s={line} w="brush" pic={full ? PICS.brush : null} />}
    <Chips words={CARE_W} cls={(w) => `${i === 4 && ask.no === w ? 'no' : ''} ${i === 4 && ask.hint === w ? 'want' : ''} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />
  </>
}

/* ───────── 날마다의 차림 ───────── */
const MEET4 = (ko: string, en: string): Line => [ko + ' 하나씩 눌러 봐.', en + ' Tap each one.']
const FRIEND: Line = ['잘 듣고, 그 친구를 찾아 줘!', 'Listen, and find that friend!'], TOUCH_IT: Line = ['잘 듣고, 그곳을 살짝 눌러 줘!', 'Listen, and touch it gently!']
const touch = (ws: string[]) => Object.fromEntries(ws.map((w) => [w, `Touch the ${w}.`]))
const CAN: Record<string, string> = { run: 'The horse can run.', walk: 'The duck can walk.', hop: 'The rabbit can hop.' }
const FIND: Record<string, FindCfg> = {
  L04D01: { look: PETS, meet: true, tray: true, asks: ['kitten', 'unicorn', 'puppy'], sentence: { s: 'It is a kitten.', w: 'kitten' }, say: { meet: MEET4('동물 친구가 셋 있어!', 'Three animal friends!'), ask: FRIEND, sent: ['누구일까? 맞는 친구를 눌러 줘!', 'Who is it? Tap the right friend.'] } },
  L04D02: { look: HIDE, meet: true, tray: true, asks: ['horse', 'duck', 'fox'], sentence: { s: 'I see a fox.', w: 'fox' }, say: { meet: ['풀숲에 친구들이 숨어 있어! 풀숲을 눌러 봐.', 'Friends are hiding! Tap the bushes.'], ask: FRIEND, sent: ['누가 보일까? 맞는 친구를 눌러 줘!', 'Who do you see? Tap the right friend.'] } },
  L04D03: { look: POOL, meet: true, tray: true, asks: ['turtle', 'fish', 'butterfly'], sentence: { s: 'A blue butterfly.', w: 'butterfly' }, say: { meet: MEET4('물가에 친구가 셋 있어!', 'Three friends by the pond!'), ask: FRIEND, sent: ['누구일까? 맞는 친구를 눌러 줘!', 'Who is it? Tap the right friend.'] } },
  L04D04: { look: REVIEW1, meet: false, asks: 5, say: { ask: ['풀밭에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it in the meadow! Listen and find."] } },
  L04D05: { look: BODY, meet: true, tray: true, line: touch(['tail', 'paw', 'wing']), asks: ['paw', 'wing', 'tail'], sentence: { s: 'It has a tail.', w: 'tail' }, say: { meet: ['강아지와 오리야! 반짝이는 곳을 하나씩 눌러 봐.', 'A puppy and a duck! Tap each shiny spot.'], ask: TOUCH_IT, sent: ['강아지에게 무엇이 있을까? 맞는 곳을 눌러 줘!', 'What does the puppy have? Tap the right spot.'] } },
  L04D06: { look: FACE, meet: true, tray: true, line: touch(['ear', 'nose', 'mouth']), asks: ['nose', 'mouth', 'ear'], sentence: { s: 'Touch the ear.', w: 'ear' }, say: { meet: ['아기 고양이 얼굴이야! 반짝이는 곳을 하나씩 눌러 봐.', "It's a kitten's face! Tap each shiny spot."], ask: TOUCH_IT, sent: ['어디를 눌러 볼까? 맞는 곳을 눌러 줘!', 'Where do we touch? Tap the right spot.'] } },
  L04D07: { look: KID, meet: true, tray: true, line: touch(['head', 'eye', 'hand']), asks: ['hand', 'eye', 'head'], sentence: { s: 'Touch the head.', w: 'head' }, say: { meet: ['친구가 왔어! 반짝이는 곳을 하나씩 눌러 봐.', 'Our friend is here! Tap each shiny spot.'], ask: TOUCH_IT, sent: ['어디를 눌러 볼까? 맞는 곳을 눌러 줘!', 'Where do we touch? Tap the right spot.'] } },
  L04D08: { look: REVIEW2, meet: false, asks: 5, line: touch(['ear', 'tail', 'paw', 'wing', 'head', 'hand']), say: { ask: ['몸 짚기 놀이를 하자! 잘 듣고 살짝 눌러 줘.', "Let's play touch-it! Listen and touch gently."] } },
  L04D10: { look: MOVE, meet: true, tray: true, line: CAN, asks: ['walk', 'run', 'hop'], sentence: { s: 'The rabbit can hop.', w: 'hop' }, say: { meet: MEET4('동물들이 움직여!', 'The animals are moving!'), ask: ['잘 듣고, 그렇게 움직이는 친구를 찾아 줘!', 'Listen, and find the friend who moves like that!'], sent: ['토끼는 무엇을 할 수 있을까? 맞는 것을 눌러 줘!', 'What can the rabbit do? Tap the right one.'] } },
  L04D11: { look: REVIEW3, meet: false, asks: 5, line: { ...CARE_LINE, ...CAN }, say: { ask: ['선반에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it on the shelf! Listen and find."] } },
  L04D12: { look: REST, meet: true, tray: true, line: { sleep: 'I can sleep.', play: 'I can play.', dance: 'I can dance.' }, asks: ['play', 'sleep', 'dance'], sentence: { s: 'I can dance.', w: 'dance' }, say: { meet: MEET4('동물 친구의 방이야!', "It's our pet's room!"), ask: ['잘 듣고, 그렇게 하는 그림을 찾아 줘!', 'Listen, and find the right picture!'], sent: ['무엇을 할 수 있을까? 맞는 것을 눌러 줘!', 'What can you do? Tap the right one.'] } },
}
const NEED: FeedCfg = {
  look: STATE, words: ['hungry', 'thirsty', 'clean'], line: { hungry: 'The puppy is hungry.', thirsty: 'The puppy is thirsty.', clean: "Let's make the puppy clean." }, sentence: { s: 'The puppy is hungry.', w: 'hungry' },
  after: { hungry: 'Thank you!', thirsty: 'Thank you!' }, bubble: (i) => (i >= 1 && i <= 3 ? ['hungry', 'thirsty', 'clean'][i - 1] : null),
  say: { ask: ['강아지가 무엇을 바라는지 잘 듣고, 맞는 것을 끌어다 줘!', 'Listen to what the puppy needs, and drag it over!'], free: ['다 했어! 마음대로 돌봐 줘. 다 놀면 초록 단추를 눌러.', 'All done! Take care of the puppy as you like. Tap the green button when you finish.'] },
}
const TRICK: Record<string, string> = { puppy: 'The puppy can run.', kitten: 'The kitten can play.', unicorn: 'The unicorn can dance.', fox: 'The fox can hop.', horse: 'The horse can run.', duck: 'The duck can walk.' }
const STAGE: HomeCfg = { look: SHOW, line: (w) => TRICK[w], say: [['동물 친구의 재주 쇼야! 아래 그림을 눌러서 무대에 세워 봐.', "It's a pet show! Tap the pictures below to put them on the stage."], ['멋진 쇼야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a great show! Drag them to move. Tap the green button when you finish.']] }
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 4단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE4: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  L04D09: scene(6, 'room', Care), L04D13: scene(6, 'room', (p) => <Feed {...p} cfg={NEED} />), L04D14: scene(2, 'room', (p) => <MyHome {...p} cfg={STAGE} />),
}
