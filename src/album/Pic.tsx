import { useEffect, useState } from 'react'
import { usePhotoBlob } from '../core/kit'

/** 저장된 사진 한 장. k 가 바뀌면 다시 읽는다 (고쳐 그린 그림) */
export const Pic = ({ id, k = 0 }: { id: string; k?: number }) => {
  const b = usePhotoBlob(id, k), [u, setU] = useState('')
  useEffect(() => { if (!b) return; const x = URL.createObjectURL(b); setU(x); return () => URL.revokeObjectURL(x) }, [b])
  return u ? <img src={u} alt="사진" draggable={false} /> : null
}
