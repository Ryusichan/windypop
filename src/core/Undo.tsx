// 방금 치운 것을 바로 되돌리는 단추. 치우고 나서 8초 동안 아래 가운데에 뜬다 (그 뒤에는 보호자 방 휴지통에서 되살린다)
import { useEffect, useState } from 'react'
import { onGone, restore, save, useGame } from './store'
import type { Trash } from './types'
import { say } from './voice'
import { sfx } from './sfx'
import { Btn, UndoIcon } from './ui'

export function Undo() {
  const [t, setT] = useState<Trash | null>(null), room = useGame((g) => g.room)
  useEffect(() => onGone(setT), [])
  useEffect(() => { if (t) { const id = setTimeout(() => setT(null), 8000); return () => clearTimeout(id) } }, [t])
  useEffect(() => setT(null), [room])
  if (!t) return null
  return <div className="undo"><Btn label="되돌리기" className="big call" onTap={() => { if (save().trash.includes(t)) { restore(t); sfx.twinkle(); say('다시 돌려놨어!', 'It is back!') } setT(null) }}><UndoIcon /></Btn></div>
}
