// 5단계 "패션과 색칠"(L05, 57~70일째)의 장면 놀이. 찾기(Find)·꾸미기(MyHome) 틀을 다시 쓰고, 새 틀 하나를 더했다:
//  문질러 하기(Rub): 들리는 것(물감·연필…)을 고른 다음 드레스·왕관·종이를 문지르면 색이 입혀지고 그림이 그려진다 (6·7·12일)
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look6.tsx.
// 옷과 색은 고르는 놀이일 뿐이다. 무엇을 골라도 좋고, 차림이나 생김새를 평가하는 말은 없다.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { sayEn } from '../core/voice'
import { sfx } from '../core/sfx'
import { shout } from './data'
import { PICS } from './pics'
import { Slot, Thing, useAsk, useLater, useStep, useTell, type SceneProps } from './kit'
import { Chips, Find, findN, type FindCfg } from './Days'
import { MEET, MyHome, WHAT, useHop, useMeet, type HomeCfg } from './Days2'
import { ART, BEAUTY, DYE2, FEEL, JEWEL, REVIEW1, REVIEW2, REVIEW3, SHAPES, SHINE, SHOES, STICK, TOPS, WORK } from './look6'

type Line = [string, string]

/* ───────── 문질러 하기 (6일째 색 입히기, 7일째 왕관 색, 12일째 그리기. 7단계 날씨·정원·하루 때도 이 틀을 쓴다) ─────────
   0 낱말 셋 눌러 보기 → 1·2·3 들리는 것을 고른 다음 문지르기 → 4 문장 → 5 마음대로
   다른 것을 골라도 꾸중 없이 그 이름을 들려주고 다시 묻는다. 문지른 것은 did 에 차례대로 쌓이고, 생김새(look.target.draw)가 그것을 보고 그린다 */
export interface RubCfg {
  look: { bg: ReactNode; deco: { x: number; y: number; w: number; z?: number; pic: ReactNode }[]; target: { x: number; y: number; w: number; name: string; draw: (did: string[]) => ReactNode }; tools: { w: string; name: string; x: number; y: number; size: number; pic: ReactNode }[] }
  /** 낱말 셋, 물어볼 차례, 그때 들려줄 말 */ words: string[]; asks: string[]; line: Record<string, string>; sentence: { s: string; w: string }
  say: { ask: Line; free: Line }
}
export function Rub({ i, next, cfg }: SceneProps & { cfg: RubCfg }) {
  const L = cfg.look, later = useLater(), tell = useTell(), { busy, step } = useStep(i, next), { seen, meet } = useMeet(cfg.words, step, i === 0), { hop, bump } = useHop()
  // 하다 나갔다 와도 앞 칸에서 한 것은 남아 있다
  const [tool, setTool] = useState(''), [did, setDid] = useState<string[]>(() => cfg.asks.slice(0, Math.max(0, Math.min(i - 1, 3)))), [full, setFull] = useState(false), len = useRef(0)
  const stepWord = i >= 1 && i <= 3 ? cfg.asks[i - 1] : '', rubbing = !!stepWord && tool === stepWord, free = i === 5
  const want = stepWord && !rubbing ? stepWord : i === 4 && !full ? cfg.sentence.w : null, line = i === 4 ? cfg.sentence.s : cfg.line[stepWord || cfg.asks[0]]
  const ask = useAsk(busy ? null : want, () => sayEn(line))
  useEffect(() => {
    len.current = 0; if (i >= 1 && i <= 3) setTool('')
    if (i === 0) tell(...MEET)
    if (i === 1) tell(cfg.say.ask[0], cfg.say.ask[1], line)
    if (i === 2 || i === 3) later(() => sayEn(line), 500)
    if (i === 4) tell('빈자리에 맞는 말을 눌러 줘!', 'Tap the right word.', line)
    if (i === 5) tell(...cfg.say.free)
  }, [i])
  const pick = (w: string) => {
    if (busy) return
    if (stepWord && !rubbing) { if (ask.pick(w)) { setTool(w); bump(w); sayEn(shout(w)) } return }
    sfx.tap(); bump(w); sayEn(shout(w)); if (free) { setTool(w); len.current = 0 }
  }
  /** 고른 것으로 문지르면 바로 보이기 시작한다. 1·2·3칸에서는 그 물건 가로의 한 배 반쯤 문지르면 다음 칸으로 */
  const rub = (d: number) => {
    if (busy || !(rubbing || (free && tool))) return
    len.current += d
    if (len.current >= 40 && did[did.length - 1] !== tool) { setDid((x) => [...x.filter((y) => y !== tool), tool]); sfx.pop() }
    if (rubbing && len.current >= 150) { sfx.twinkle(); sayEn(shout(stepWord)); step(1800) }
  }
  const chip = (w: string) => {
    if (i === 0) return meet(w)
    if (busy) return
    if (i === 4 && !full) { if (ask.pick(w)) { setFull(true); bump('target'); sayEn(line); step(2800) } return }
    sfx.tap(); sayEn(shout(w))
  }
  return <>
    <div className="slay2">{L.bg}
    {L.deco.map((d, k) => <div key={k} className="sdeco" style={{ left: `${d.x}%`, top: `${d.y}%`, width: `${d.w}%`, zIndex: d.z }}>{d.pic}</div>)}
    <Thing id="target" x={L.target.x} y={L.target.y} w={L.target.w} z={20} label={L.target.name} cls={`scook ${rubbing && !busy ? 'ready' : ''}`} onTap={() => { bump('target'); sfx.tap() }} onRub={rub}><span key={hop.target ?? 0} className={hop.target ? 'shop' : ''}>{L.target.draw(did)}</span></Thing>
    {L.tools.map((t) => <Thing key={t.w} id={t.w} x={t.x} y={t.y} w={t.size} z={40} label={t.name} cls={`${ask.no === t.w ? 'no' : ''} ${ask.hint === t.w ? 'want' : ''} ${tool === t.w ? 'pick' : ''}`} onTap={() => pick(t.w)}><span key={hop[t.w] ?? 0} className={hop[t.w] ? 'shop' : ''}>{t.pic}</span></Thing>)}</div>
    {i === 4 && <Slot s={cfg.sentence.s} w={cfg.sentence.w} pic={full ? PICS[cfg.sentence.w] : null} />}
    <Chips words={cfg.words} cls={(w) => `${i === 4 && ask.no === w ? 'no' : ''} ${i === 4 && ask.hint === w ? 'want' : ''} ${i === 0 && !seen.includes(w) ? 'hid2' : ''}`} onTap={chip} />
  </>
}

/* ───────── 날마다의 차림 ───────── */
const MEET5 = (ko: string, en: string): Line => [ko + ' 하나씩 눌러 봐.', en + ' Tap each one.']
const WANT: Line = ['무엇을 고를까? 맞는 것을 눌러 줘!', 'Which one do you want? Tap the right one.'], LISTEN: Line = ['잘 듣고, 찾아 줘!', 'Listen, and find it!']
const yell = (ws: string[]) => Object.fromEntries(ws.map((w) => [w, shout(w)]))
const FIND: Record<string, FindCfg> = {
  L05D01: { look: TOPS, meet: true, tray: true, asks: ['skirt', 'pants', 'shirt'], sentence: { s: 'I want a skirt.', w: 'skirt' }, say: { meet: MEET5('옷 가게야!', "It's a clothes shop!"), ask: LISTEN, sent: WANT } },
  L05D02: { look: SHOES, meet: true, tray: true, asks: ['boots', 'coat', 'socks'], sentence: { s: 'I have boots.', w: 'boots' }, say: { meet: MEET5('나갈 준비를 하자!', "Let's get ready to go out!"), ask: ['잘 듣고, 탁자에 챙겨 놓아 줘!', 'Listen, and put it on the table!'], sent: ['무엇을 챙겼을까? 맞는 것을 눌러 줘!', 'What do you have? Tap the right one.'] } },
  L05D03: { look: JEWEL, meet: true, tray: true, asks: ['necklace', 'earrings', 'crown'], sentence: { s: 'I want a crown.', w: 'crown' }, say: { meet: MEET5('반짝이는 것이 셋 있어!', 'Three shiny things!'), ask: ['잘 듣고, 보석 상자에 담아 줘!', 'Listen, and put it in the jewel box!'], sent: WANT } },
  L05D04: { look: REVIEW1, meet: false, asks: 5, say: { ask: ['옷장에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it in the closet! Listen and find."] } },
  L05D05: { look: BEAUTY, meet: true, tray: true, asks: ['comb', 'lipstick', 'ribbon'], sentence: { s: 'A pink ribbon.', w: 'ribbon' }, say: { meet: MEET5('꾸미는 탁자야!', "It's a dressing table!"), ask: LISTEN, sent: WHAT } },
  L05D08: { look: REVIEW2, meet: false, asks: 5, line: yell(['purple', 'black', 'brown', 'gray', 'gold', 'silver']), say: { ask: ['선반에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it on the shelf! Listen and find."] } },
  L05D09: { look: SHAPES, meet: true, tray: true, asks: ['square', 'triangle', 'circle'], sentence: { s: "It's a circle.", w: 'circle' }, say: { meet: MEET5('모양 블록이야!', 'Shape blocks!'), ask: LISTEN, sent: WHAT } },
  L05D10: { look: STICK, meet: true, tray: true, asks: ['star', 'flower', 'heart'], sentence: { s: 'A pink heart.', w: 'heart' }, say: { meet: MEET5('붙이는 그림이 셋 있어!', 'Three stickers!'), ask: ['잘 듣고, 종이에 붙여 줘!', 'Listen, and stick it on the paper!'], sent: WHAT } },
  L05D11: { look: REVIEW3, meet: false, asks: 5, say: { ask: ['선반에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it on the shelf! Listen and find."] } },
  L05D13: { look: FEEL, meet: true, tray: true, line: { long: 'A long ribbon.', short: 'A short ribbon.', soft: "It's soft." }, asks: ['short', 'soft', 'long'], sentence: { s: 'A long ribbon.', w: 'long' }, say: { meet: MEET5('리본과 폭신한 것이 있어!', 'Ribbons and something soft!'), ask: LISTEN, sent: ['어떤 리본일까? 맞는 것을 눌러 줘!', 'Which ribbon is it? Tap the right one.'] } },
}
const RUB_FREE: Line = ['다 했어! 마음대로 골라서 문질러 봐. 다 놀면 초록 단추를 눌러.', 'All done! Pick and rub as you like. Tap the green button when you finish.']
const RUB: Record<string, RubCfg> = {
  L05D06: { look: DYE2, words: ['purple', 'black', 'brown'], asks: ['black', 'brown', 'purple'], line: { purple: 'A purple dress.', black: 'A black dress.', brown: 'A brown dress.' }, sentence: { s: 'My dress is purple.', w: 'purple' }, say: { ask: ['드레스를 물들이자! 들리는 색을 고른 다음, 드레스를 쓱쓱 문질러 봐.', "Let's dye the dress! Pick the colour you hear, then rub the dress."], free: RUB_FREE } },
  L05D07: { look: SHINE, words: ['gray', 'gold', 'silver'], asks: ['silver', 'gray', 'gold'], line: { gray: 'A gray crown.', gold: 'A gold crown.', silver: 'A silver crown.' }, sentence: { s: 'A gold crown.', w: 'gold' }, say: { ask: ['왕관을 칠하자! 들리는 색을 고른 다음, 왕관을 쓱쓱 문질러 봐.', "Let's colour the crown! Pick the colour you hear, then rub the crown."], free: RUB_FREE } },
  L05D12: { look: ART, words: ['paint', 'draw', 'color'], asks: ['draw', 'color', 'paint'], line: { draw: 'Draw a star.', color: 'Color the star.', paint: 'Paint the sky.' }, sentence: { s: 'Draw a star.', w: 'draw' }, say: { ask: ['그림을 그리자! 들리는 것을 고른 다음, 종이를 쓱쓱 문질러 봐.', "Let's make a picture! Pick the one you hear, then rub the paper."], free: RUB_FREE } },
}
const MINE: HomeCfg = { look: WORK, say: [['내 작품을 만들자! 아래 그림을 눌러서 종이에 붙여 봐.', "Let's make your own picture! Tap the pictures below to stick them on the paper."], ['멋진 작품이야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a lovely picture! Drag things to move them. Tap the green button when you finish.']] }
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 5단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE5: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(RUB).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Rub {...p} cfg={cfg} />)])),
  L05D14: scene(2, 'room', (p) => <MyHome {...p} cfg={MINE} />),
}
