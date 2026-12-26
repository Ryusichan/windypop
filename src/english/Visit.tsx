// 영어 모험 마무리의 '놀러 가기'로 다른 방에 왔을 때 (arg 'en:L01D02'): 그날 만난 낱말 그림이 위쪽에 잠깐 떠서 영어로 한 번 들려주고 사라진다.
// 손가락을 막지 않는다 (누르는 것이 아니다). 방의 첫 안내가 끝날 즈음 말한다. 동물 방(PetRoom.tsx 의 QUEST)과 OWN 에 적은 날은 방이 따로 놀이를 이끌어서 여기서는 하지 않는다.
import { useEffect, useState } from 'react'
import { useGame } from '../core/store'
import { sayEn } from '../core/voice'
import { WORDS, cap, dayOf } from './data'
import { PICS } from './pics'
import './visit.css'

/** 가는 방에 그날 낱말로 하는 놀이가 따로 있는 날: 그 놀이가 낱말을 보여 주고 말하니 여기서는 띄우지 않는다 (안내 말이 겹치지 않게) */
const OWN = new Set(['L01D02', 'L01D03', 'L01D05', 'L01D06', 'L01D07', 'L01D09', 'L01D10', 'L01D13', 'L02D01', 'L02D03', 'L02D05', 'L03D01', 'L03D02', 'L03D06', 'L05D01', 'L05D02', 'L05D03', 'L05D05', 'L05D06', 'L05D07', 'L05D09', 'L05D10', 'L05D12', 'L06D02', 'L06D03', 'L06D05', 'L06D07', 'L07D07', 'L08D02', 'L08D03', 'L08D13'])

export default function Visit() {
  const arg = useGame((g) => g.arg), room = useGame((g) => g.room)
  const day = arg?.startsWith('en:') && room !== 'pets' && room !== 'english' && !OWN.has(arg.slice(3)) ? dayOf(arg.slice(3)) : undefined
  const words = (day?.wordIds ?? []).filter((w) => PICS[w]).slice(0, 3)
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!words.length) return
    const a = window.setTimeout(() => { setShow(true); sayEn(words.map((w) => cap(WORDS[w].text) + '!').join(' ')) }, 4200)
    const b = window.setTimeout(() => setShow(false), 10500)
    return () => { clearTimeout(a); clearTimeout(b); setShow(false) }
  }, [arg, room])
  if (!show) return null
  return <div className="evisit" aria-hidden>{words.map((w) => <div key={w} className="evisitw">{PICS[w]}</div>)}</div>
}
